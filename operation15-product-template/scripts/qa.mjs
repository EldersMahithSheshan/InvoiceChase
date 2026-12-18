import { readFileSync, accessSync } from "node:fs";
import assert from "node:assert/strict";
const gates = JSON.parse(readFileSync("config/quality-gates.json"));
assert.equal(
  Object.values(gates.weights).reduce((a, b) => a + b),
  100,
);
assert.ok(gates.failClosed && !gates.ciEnabled);
for (const suite of ["unit", "integration", "browser", "a11y", "visual"])
  accessSync("tests/" + suite + "/PLAN.md");
for (const report of ["requirements", "design", "test", "security", "release"])
  accessSync("docs/" + report + ".md");
import { createHash } from "node:crypto";
import { realpathSync, statSync } from "node:fs";
import { isAbsolute, relative, sep } from "node:path";
function required(text, key) {
  assert.ok(typeof text === "string" && text.trim(), key + " required");
}
function artifact(path, digest) {
  required(path, "relative artifact");
  const rel = relative(process.cwd(), realpathSync(path));
  assert.ok(
    !isAbsolute(path) && !isAbsolute(rel) && rel.split(sep)[0] !== "..",
    "proof outside root",
  );
  const file = statSync(path);
  assert.ok(file.isFile() && file.size > 0, "empty proof");
  assert.equal(
    createHash("sha256").update(readFileSync(path)).digest("hex"),
    digest,
    "proof digest mismatch",
  );
}
const names = new Set(gates.workflows);
assert.ok(names.size > 0 && names.size === gates.workflows.length);
for (const e of JSON.parse(readFileSync("config/approved-skills.json")).entries)
  if (e.installed && e.kind === "skill")
    assert.ok(names.has(e.name), "missing decision for " + e.name);
accessSync("workflow-evidence.json");
const rows = JSON.parse(readFileSync("workflow-evidence.json"));
assert.ok(
  Array.isArray(rows) && rows.length === names.size,
  "one decision per workflow required",
);
for (const row of rows) {
  assert.ok(names.delete(row.name), "duplicate or unknown workflow");
  assert.equal(typeof row.discovered, "boolean");
  assert.equal(typeof row.invoked, "boolean");
  if (row.status === "not-applicable") {
    required(row.reason, "scope rationale");
    required(row.decision, "scope decision reference");
    assert.equal(row.invoked, false);
    console.log(
      "Scope exclusion requires review",
      row.name,
      row.reason,
      row.decision,
    );
    continue;
  }
  assert.equal(row.status, "executed", row.name + " incomplete");
  for (const k of ["input", "finding", "action", "verification"])
    required(row[k], k);
  artifact(row.path, row.sha256);
  if (row.mode === "native") {
    assert.ok(row.discovered && row.invoked, "native selection required");
    required(row.surface, "surface");
    required(row.selectedPath, "selected path");
    artifact(row.selectionProof, row.selectionSha256);
  } else {
    assert.equal(row.mode, "manual");
    assert.equal(row.invoked, false);
  }
  console.log(row.name, row.mode, row.path);
}
console.log(
  "Workflow records structurally verified. Review content, exclusions and release gates separately.",
);
