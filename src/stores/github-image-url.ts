import type { GitHubStoreSettings } from "../types";

export interface GitHubImageRef {
  owner: string;
  repo: string;
  ref: string;
  path: string[];
}

export function githubImageRef(value: string, settings: GitHubStoreSettings): GitHubImageRef | null {
  const [owner, repo, extra] = settings.repo.trim().split("/");
  const ref = settings.branch.trim();
  if (!owner || !repo || extra || !/^[\w.-]+$/.test(owner) || !/^[\w.-]+$/.test(repo) || !ref) return null;
  try {
    const source = new URL(value);
    if (source.protocol !== "https:" || source.port || source.username || source.password) return null;
    const parts = source.pathname.slice(1).split("/").map(decodeURIComponent);
    const same = (a: string[], b: string[]) => b.every((v, i) => a[i]?.toLowerCase() === v.toLowerCase());
    const exactPrefix = (prefix: string[]) => prefix.every((v, i) => parts[i] === v);
    let path: string[] | undefined;
    const branch = ref.split("/");
    if (source.hostname === "raw.githubusercontent.com" && same(parts, [owner, repo])) {
      for (const prefix of [[...branch], ["refs", "heads", ...branch]]) {
        if (prefix.every((v, i) => parts[2 + i] === v)) {
          path = parts.slice(2 + prefix.length);
          break;
        }
      }
    } else if (source.hostname === "github.com" && same(parts, [owner, repo]) && parts[2] === "raw") {
      for (const prefix of [branch, ["refs", "heads", ...branch]]) {
        if (prefix.every((v, i) => parts[3 + i] === v)) {
          path = parts.slice(3 + prefix.length);
          break;
        }
      }
    } else if (source.hostname === "cdn.jsdelivr.net" && same(parts, ["gh", owner]) && parts[2] === `${repo}@${ref}`) {
      path = parts.slice(3);
    }
    // An explicitly configured historical CDN can be recognised, but never receives the token.
    if (!path) {
      const custom = safeImageDomain(settings.customDomain);
      if (custom?.origin === source.origin) {
        const prefix = custom.pathname.split("/").slice(1).filter(Boolean).map(decodeURIComponent);
        if (exactPrefix(prefix)) path = parts.slice(prefix.length);
      }
    }
    if (!path?.length || path.some((p) => !p || p === "." || p === ".." || /[\\/\x00-\x1f\x7f]/.test(p))) return null;
    return { owner, repo, ref, path };
  } catch {
    return null;
  }
}

export function safeImageDomain(value: string): URL | null {
  try {
    const u = new URL(value.trim());
    if (u.protocol === "https:" && !u.username && !u.password && !u.search && !u.hash) return u;
  } catch { /* empty or invalid */ }
  return null;
}

export function githubContentsUrl(image: GitHubImageRef): string {
  return `https://api.github.com/repos/${encodeURIComponent(image.owner)}/${encodeURIComponent(image.repo)}/contents/${image.path.map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(image.ref)}`;
}

export function stableRawUrl(image: GitHubImageRef): string {
  return `https://raw.githubusercontent.com/${encodeURIComponent(image.owner)}/${encodeURIComponent(image.repo)}/${image.ref.split("/").map(encodeURIComponent).join("/")}/${image.path.map(encodeURIComponent).join("/")}`;
}
