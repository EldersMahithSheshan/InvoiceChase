import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const read = (p) => readFileSync(p, "utf8");
const lock = JSON.parse(read("package-lock.json")).packages;
for (const [name, item] of Object.entries(lock)) {
  if (!name) continue;
  assert.equal(new URL(item.resolved).origin, "https://registry.npmjs.org");
  assert.match(item.integrity, /^sha512-/);
  if (item.hasInstallScript) assert.equal(name, "node_modules/esbuild");
}
const page = read("dist/index.html");
for (const type of ["script", "style"]) {
  const parts = [
    ...page.matchAll(
      new RegExp("<" + type + ">([\\s\\S]+?)</" + type + ">", "g"),
    ),
  ];
  assert.equal(parts.length, 1);
  const hash = createHash("sha256").update(parts[0][1]).digest("base64");
  assert.ok(page.includes(type + "-src 'sha256-" + hash + "'"));
}
for (const rule of [
  "default-src 'none'",
  "worker-src 'self'",
  "form-action 'none'",
  "base-uri 'none'",
])
  assert.ok(page.includes(rule));
for (const path of ["src/app.js", "src/model.js"])
  assert.doesNotMatch(
    read(path),
    /\b(fetch|eval|XMLHttpRequest|WebSocket|sendBeacon)\s*\(/,
  );
assert.match(read("dist/sw.js"), /e.request.mode === "navigate"/);
console.log(
  "Registry origins, lock integrity metadata, script inventory, CSP hashes, source transport and worker checks passed",
);
