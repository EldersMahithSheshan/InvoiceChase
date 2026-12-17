import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const packages = Object.values(
  JSON.parse(readFileSync("package-lock.json")).packages,
);
for (const p of packages)
  assert.ok(["MIT", "MPL-2.0", "Apache-2.0"].includes(p.license));
assert.match(
  readFileSync("LICENSE", "utf8"),
  /MIT License[\s\S]*2026 Mahith Sheshan/,
);
assert.match(
  readFileSync("dist/PapaParse-LICENSE.txt", "utf8"),
  /Matthew Holt/,
);
let files = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard"],
  { encoding: "utf8" },
)
  .trim()
  .split("\n");
for (let path of [...files, "dist/index.html", "dist/sw.js"])
  assert.doesNotMatch(
    readFileSync(path, "utf8"),
    /AKIA[A-Z0-9]{16}|gh[pousr]_[\w]{30,}|github_pat_\w{30,}|sk-[\w-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:password|secret|token)\s*[:=]\s*["'][^"']{10,}/i,
    path,
  );
console.log(
  "Licence allowlist and secret patterns passed",
  packages.length,
  files.length,
);
