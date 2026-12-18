import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  cpSync,
  writeFileSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
test("synthetic contract only — template workflow decisions", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "ledger-contract-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  cpSync("operation15-product-template", dir, { recursive: true });
  const names = JSON.parse(
    readFileSync(join(dir, "config/approved-skills.json")),
  )
    .entries.filter((e) => e.installed && e.kind === "skill")
    .map((e) => e.name);
  assert.equal(names.length, 9);
  const run = () =>
    spawnSync(process.execPath, ["scripts/qa.mjs"], {
      cwd: dir,
      encoding: "utf8",
    });
  assert.notEqual(run().status, 0, "missing evidence must stop QA");
  const rows = names.map((name, i) => {
    const path = "proof-" + i + ".txt",
      text = "Synthetic contract fixture for " + name;
    writeFileSync(join(dir, path), text);
    return {
      name,
      status: "executed",
      mode: "manual",
      discovered: false,
      invoked: false,
      path,
      sha256: createHash("sha256").update(text).digest("hex"),
      verification: "Synthetic fixture verified locally",
      input: "Synthetic fixture",
      finding: "Demonstration only",
      action: "No change",
    };
  });
  function expect(label, patch, ok = false) {
    const copy = structuredClone(rows);
    patch(copy);
    writeFileSync(join(dir, "workflow-evidence.json"), JSON.stringify(copy));
    const r = run();
    assert.equal(r.status === 0, ok, label + " " + r.stderr);
    console.log(label, r.status);
  }
  expect("manual", () => {}, true);
  expect("missing row", (a) => a.pop());
  expect("duplicate", (a) => (a[0] = a[1]));
  for (const status of ["partial", "blocked", "unknown"])
    expect(status, (a) => (a[0].status = status));
  expect("verification absent", (a) => delete a[0].verification);
  expect("wrong digest", (a) => (a[0].sha256 = "bad"));
  expect("missing proof", (a) => (a[0].path = "none"));
  expect("out of root", (a) => (a[0].path = "../proof"));
  expect("false native", (a) => (a[0].mode = "native"));
  expect("manual claiming invocation", (a) => (a[0].invoked = true));
  expect("unsupported exclusion", (a) => (a[0].status = "not-applicable"));
  expect(
    "documented exclusion",
    (a) =>
      (a[0] = {
        name: names[0],
        status: "not-applicable",
        reason: "No UI in synthetic scope",
        decision: "Fixture scope review 1",
        discovered: false,
        invoked: false,
      }),
    true,
  );
});
