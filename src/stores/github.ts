import { normalizePath, requestUrl, type RequestUrlParam } from "obsidian";
import type { GitHubStoreSettings, RemoteStore, UploadInput, UploadResult } from "../types";
import { arrayBufferToBase64, sanitizePathSegment } from "../utils";

import { githubImageRef, safeImageDomain, stableRawUrl } from "./github-image-url";

// Stores are recreated across notes, but all writes advance the same branch.
let writeQueue: Promise<void> = Promise.resolve();

async function putImage(options: RequestUrlParam): Promise<void> {
  const delays = [350, 900, 1800];
  for (let attempt = 0; ; attempt++) {
    const response = await requestUrl(options).catch(() => {
      throw new Error("GitHub image upload request failed.");
    });
    if (response.status === 200 || response.status === 201) return;
    if (response.status !== 409 || attempt >= delays.length) {
      throw new Error('GitHub image upload failed (HTTP ' + response.status + ').');
    }
    await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
  }
}

export class GitHubStore implements RemoteStore {
  readonly type = "github" as const;

  constructor(readonly id: string, private settings: GitHubStoreSettings) {}

  async upload(input: UploadInput): Promise<UploadResult> {
    const { owner, repo } = parseRepo(this.settings.repo);
    const remotePath = this.createRemotePath(input);
    const endpoint = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodePath(remotePath)}`;
    const options: RequestUrlParam = {
      url: endpoint,
      method: "PUT",
      headers: {
        Authorization: `Bearer ${this.settings.token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "X-GitHub-Api-Version": "2022-11-28"
      },
      body: JSON.stringify({
        message: `Upload image ${remotePath}`,
        content: arrayBufferToBase64(input.data),
        branch: this.settings.branch
      }),
      throw: false
    };
    const write = writeQueue.then(() => putImage(options));
    writeQueue = write.catch(() => {});
    await write;

    return {
      remotePath,
      url: this.publicUrl(remotePath)
    };
  }

  isOwnedUrl(value: string): boolean {
    return githubImageRef(value, this.settings) !== null;
  }

  private createRemotePath(input: UploadInput): string {
    const ext = input.extension.toLowerCase();
    const documentName = input.activeFile?.basename ?? input.fileName.replace(/\.[^.]+$/, "");
    const folder = sanitizePathSegment(documentName);
    const originalName = sanitizePathSegment(input.fileName.replace(/\.[^.]+$/, ""), "image");
    const fileName = `${originalName}-${randomSuffix()}.${ext}`;
    return normalizePath(`${folder}/${fileName}`).replace(/^\/+/, "");
  }

  private publicUrl(remotePath: string): string {
    const { owner, repo } = parseRepo(this.settings.repo);
    const path = remotePath.split("/");
    const customDomain = safeImageDomain(this.settings.customDomain);
    if (!this.settings.privateImages && !this.settings.useTokenForPrivateImages && customDomain) {
      return `${customDomain.href.replace(/\/+$/, "")}/${path.map(encodeURIComponent).join("/")}`;
    }
    // Never persist the PAT or a possibly signed GitHub download_url in Markdown.
    return stableRawUrl({ owner, repo, ref: this.settings.branch, path });
  }
}

export function validateGitHubSettings(settings: GitHubStoreSettings): boolean {
  return /^[^/\s]+\/[^/\s]+$/.test(settings.repo.trim()) && settings.branch.trim().length > 0 && settings.token.trim().length > 0;
}

function parseRepo(shortPath: string): { owner: string; repo: string } {
  const [owner, repo] = shortPath.trim().split("/");
  if (!owner || !repo) {
    throw new Error("GitHub repository must use owner/repo format.");
  }
  return { owner, repo };
}

function encodePath(path: string): string {
  return path.split("/").map(encodeURIComponent).join("/");
}

function randomSuffix(): string {
  return Math.random().toString(36).slice(2, 12);
}
