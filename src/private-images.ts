import { requestUrl } from "obsidian";
import type { GitHubStoreSettings } from "./types";
import { githubContentsUrl, githubImageRef } from "./stores/github-image-url";
import { guessContentType, isImagePath } from "./utils";

const area = ".markdown-preview-view, .markdown-source-view, .markdown-rendered";
const maxBytes = 25 * 1024 * 1024;

export async function readPrivateImage(source: string, settings: GitHubStoreSettings): Promise<Blob | null> {
  if (!settings.privateImages) return null;
  const token = settings.readToken?.trim() || settings.token.trim();
  const image = githubImageRef(source, settings);
  if (!token || !image) return null;
  const name = image.path.at(-1) ?? "";
  if (!isImagePath(name)) return null;
  // Fetch only the fixed GitHub REST origin. Never attach credentials to the original URL.
  const response = await requestUrl({
    url: githubContentsUrl(image),
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github.raw+json"
    },
    throw: false
  });
  if (response.status !== 200 || !response.arrayBuffer.byteLength || response.arrayBuffer.byteLength > maxBytes) return null;
  const contentType = Object.entries(response.headers).find(([name]) => name.toLowerCase() === "content-type")?.[1]
    ?.split(";", 1)[0].trim().toLowerCase();
  if (contentType && !contentType.startsWith("image/") &&
      !["application/octet-stream", "application/vnd.github.raw+json"].includes(contentType)) return null;
  return new Blob([response.arrayBuffer], { type: guessContentType(name.split(".").at(-1) ?? "") });
}

interface RenderedImage {
  source: string;
  objectUrl?: string;
}

export class PrivateImageRenderer {
  private readonly watched = new Map<Document, MutationObserver>();
  private readonly rendered = new Map<HTMLImageElement, RenderedImage>();
  private readonly inflight = new Map<string, Promise<Blob | null>>();

  constructor(private readonly profiles: () => GitHubStoreSettings[]) {}

  watch(doc: Document): void {
    if (!doc.body || this.watched.has(doc)) return;
    const observer = new MutationObserver((changes) => {
      if (!this.profiles().some((profile) => profile.privateImages) && !this.rendered.size) return;
      let removed = false;
      for (const change of changes) {
        if (change.type === "attributes") this.scan(change.target);
        for (const node of Array.from(change.addedNodes)) this.scan(node);
        if (change.removedNodes.length) removed = true;
      }
      if (removed) {
        for (const img of this.rendered.keys()) if (!img.isConnected) this.release(img, false);
      }
    });
    observer.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "srcset"] });
    this.watched.set(doc, observer);
    this.scan(doc.body);
  }

  unwatch(doc: Document): void {
    this.watched.get(doc)?.disconnect();
    this.watched.delete(doc);
    for (const img of this.rendered.keys()) if (img.ownerDocument === doc) this.release(img, false);
  }

  scan(root: Node, trustedMarkdown = false): void {
    if (root.nodeType !== 1) return;
    const element = root as Element;
    if (element.tagName.toLowerCase() === "img") this.render(element as HTMLImageElement, trustedMarkdown);
    for (const img of Array.from(element.querySelectorAll("img"))) this.render(img, trustedMarkdown);
  }

  refresh(): void {
    for (const img of this.rendered.keys()) this.release(img, true);
    this.inflight.clear();
    for (const doc of this.watched.keys()) if (doc.body) this.scan(doc.body);
  }

  dispose(): void {
    for (const observer of this.watched.values()) observer.disconnect();
    this.watched.clear();
    for (const img of this.rendered.keys()) this.release(img, true);
    this.inflight.clear();
  }

  private release(img: HTMLImageElement, restore: boolean): void {
    const existing = this.rendered.get(img);
    if (!existing) return;
    this.rendered.delete(img);
    if (!existing.objectUrl) return;
    const url = img.ownerDocument.defaultView?.URL ?? URL;
    if (restore && img.getAttribute("src") === existing.objectUrl) img.setAttribute("src", existing.source);
    url.revokeObjectURL(existing.objectUrl);
  }

  private render(img: HTMLImageElement, trustedMarkdown: boolean): void {
    const source = img.getAttribute("src");
    const existing = this.rendered.get(img);
    if (existing?.objectUrl === source) {
      if (img.hasAttribute("srcset")) img.removeAttribute("srcset");
      return;
    }
    if (existing?.source === source) return;
    if (existing) this.release(img, false);
    if (!source || (!trustedMarkdown && !img.closest(area))) return;
    const profile = this.profiles().find((candidate) =>
      candidate.privateImages && Boolean(candidate.readToken?.trim() || candidate.token.trim()) &&
      githubImageRef(source, candidate) !== null
    );
    if (!profile) return;
    const state: RenderedImage = { source };
    this.rendered.set(img, state);
    let read = this.inflight.get(source);
    if (!read) {
      // No token, URL or request error is logged. Only concurrent reads are coalesced.
      read = readPrivateImage(source, profile).catch(() => null);
      this.inflight.set(source, read);
      void read.then(() => { if (this.inflight.get(source) === read) this.inflight.delete(source); });
    }
    void read.then((blob) => {
      if (this.rendered.get(img) !== state || img.getAttribute("src") !== source) return;
      if (!blob || !img.isConnected) {
        this.rendered.delete(img);
        return;
      }
      const url = img.ownerDocument.defaultView?.URL ?? URL;
      state.objectUrl = url.createObjectURL(blob);
      img.removeAttribute("srcset");
      img.setAttribute("src", state.objectUrl);
    });
  }
}
