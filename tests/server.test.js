const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

test("server resolves only files inside the side-project root", async () => {
  const { resolvePublicPath } = await import("../server.mjs");
  const root = path.resolve(__dirname, "..");

  assert.equal(resolvePublicPath("/", root), path.join(root, "index.html"));
  assert.equal(resolvePublicPath("/styles.css", root), path.join(root, "styles.css"));
  assert.equal(resolvePublicPath("/../backup-production-app/.env.local", root), null);
  assert.equal(resolvePublicPath("/%2e%2e/backup-production-app/package.json", root), null);
});

test("server sends useful content types for static assets", async () => {
  const { contentTypeFor } = await import("../server.mjs");

  assert.match(contentTypeFor("index.html"), /^text\/html/);
  assert.match(contentTypeFor("styles.css"), /^text\/css/);
  assert.match(contentTypeFor("app.js"), /^text\/javascript/);
});
