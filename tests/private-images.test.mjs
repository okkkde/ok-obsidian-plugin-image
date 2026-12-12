import assert from "node:assert/strict";
import { test } from "node:test";
import vm from "node:vm";
import { build } from "esbuild";

const bundle = await build({
  stdin: {
    contents: 'export { GitHubStore } from "./src/stores/github"; export { githubImageRef } from "./src/stores/github-image-url"; export { readPrivateImage, PrivateImageRenderer } from "./src/private-images";',
    resolveDir: process.cwd(), loader: "ts"
  },
  bundle: true, platform: "node", format: "cjs", external: ["obsidian"], write: false
});
let requests = [];
let status = 200;
const api = { normalizePath: (value) => value, requestUrl: async (options) => {
  requests.push(options);
  return { status, headers: { "content-type": "image/png" }, arrayBuffer: new Uint8Array([1,2,3]).buffer,
    json: { content: { download_url: "https://example.invalid/image.png?token=server-returned" } } };
} };
const context = { module: { exports: {} }, require: () => api, URL, Buffer, Blob };
vm.runInNewContext(bundle.outputFiles[0].text, context);
const { GitHubStore, githubImageRef, readPrivateImage, PrivateImageRenderer } = context.module.exports;
const profile = {
  repo: "alice/images", branch: "notes", token: "synthetic-upload-token",
  readToken: "synthetic-read-token", privateImages: true, customDomain: "https://cdn.jsdelivr.net/gh/alice/images@notes"
};
const legacy = "https://cdn.jsdelivr.net/gh/alice/images@notes/folder/a%20b.png";
const stable = "https://raw.githubusercontent.com/alice/images/notes/folder/a%20b.png";
const input = { fileName: "mock.png", extension: "png", data: new Uint8Array([1,2,3]).buffer };

test("private upload keeps bearer authentication out of note URLs, with or without a configured CDN", async () => {
  requests = [];
  const store = new GitHubStore("test", profile);
  const result = await store.upload(input);
  assert.match(result.url, /^https:\/\/raw\.githubusercontent\.com\/alice\/images\/notes\//);
  assert.doesNotMatch(result.url, /token|@|\?/);
  assert.equal(requests[0].headers.Authorization, "Bearer synthetic-upload-token");
  assert.equal(new URL(requests[0].url).origin, "https://api.github.com");
  assert.equal(store.isOwnedUrl(legacy), true);
});

test("unknown and malicious links cannot send an authenticated request", async () => {
  requests = [];
  for (const src of [
    "http://raw.githubusercontent.com/alice/images/notes/a.png", "https://raw.githubusercontent.com.evil.invalid/alice/images/notes/a.png",
    "https://raw.githubusercontent.com/bob/images/notes/a.png", "https://raw.githubusercontent.com/alice/images/main/a.png",
    "https://someone:opaque@raw.githubusercontent.com/alice/images/notes/a.png",
    "https://raw.githubusercontent.com/alice/images/notes/a%2Fb.png",
    "https://raw.githubusercontent.com/alice/images/notes/a.pdf",
    "https://cdn.jsdelivr.net/gh/alice/images@notes-evil/a.png"
  ]) assert.equal(await readPrivateImage(src, profile), null);
  assert.equal(requests.length, 0);
});

test("raw and legacy CDN references use the GitHub API with the read-only token", async () => {
  requests = [];
  for (const src of [stable, legacy]) {
    const result = await readPrivateImage(src, profile);
    assert.equal(result.type, "image/png");
    assert.equal(result.size, 3);
  }
  for (const opts of requests) {
    assert.equal(opts.url, "https://api.github.com/repos/alice/images/contents/folder/a%20b.png?ref=notes");
    assert.equal(opts.headers.Authorization, "Bearer synthetic-read-token");
  }
});

test("default reads fall back to the configured upload token and failed reads do not render", async () => {
  requests = [];
  status = 403;
  try {
    assert.equal(await readPrivateImage(stable, { ...profile, readToken: "" }), null);
    assert.equal(requests[0].headers.Authorization, "Bearer synthetic-upload-token");
    assert.equal(await readPrivateImage(stable, { ...profile, privateImages: false }), null);
    assert.equal(requests.length, 1);
  } finally { status = 200; }
});

test("public mode never persists a signed download URL or a domain containing credentials", async () => {
  for (const customDomain of ["", "https://user:synthetic@cdn.invalid/images", "https://cdn.invalid/images?token=bad"]) {
    const result = await new GitHubStore("test", { ...profile, privateImages: false, customDomain }).upload(input);
    assert.match(result.url, /^https:\/\/raw\.githubusercontent\.com\//);
    assert.doesNotMatch(result.url, /token|@|\?/);
  }
});

test("rendering replaces only the in-memory image URL and restores it on unload", async () => {
  const attr = new Map([["src", stable], ["srcset", "irrelevant"]]);
  let released;
  const img = {
    nodeType: 1, tagName: "IMG", isConnected: true,
    ownerDocument: { defaultView: { URL: { createObjectURL: () => "blob:temporary", revokeObjectURL: (x) => { released = x; } } } },
    closest: () => true, querySelectorAll: () => [],
    getAttribute: (name) => attr.get(name) ?? null, hasAttribute: (name) => attr.has(name),
    setAttribute: (name, value) => attr.set(name, value), removeAttribute: (name) => attr.delete(name)
  };
  const renderer = new PrivateImageRenderer(() => [profile]);
  renderer.scan(img);
  await new Promise(setImmediate);
  assert.equal(img.getAttribute("src"), "blob:temporary");
  assert.equal(img.hasAttribute("srcset"), false);
  renderer.dispose();
  assert.equal(img.getAttribute("src"), stable);
  assert.equal(released, "blob:temporary");
});

test("stores serialize writes, retry the same path and recover from failed writes", async (t) => {
  const calls = [];
  const responses = [409, 201, 403, 201];
  context.setTimeout = (callback) => setImmediate(callback);
  t.mock.method(api, "requestUrl", async (options) => {
    calls.push(options.url);
    await new Promise(setImmediate);
    return { status: responses.shift() };
  });
  const results = await Promise.allSettled([1, 2, 3].map((id) =>
    new GitHubStore(String(id), profile).upload(input)
  ));
  assert.equal(calls.length, 4);
  assert.equal(calls[0], calls[1]);
  assert.deepEqual(results.map((result) => result.status), ["fulfilled", "rejected", "fulfilled"]);
  assert.match(results[1].reason.message, /403/);
});
