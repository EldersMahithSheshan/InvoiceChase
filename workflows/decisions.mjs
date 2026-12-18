import {
  readFileSync,
  writeFileSync,
  cpSync,
  mkdtempSync,
  rmSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const hash = (path) =>
  createHash("sha256").update(readFileSync(path)).digest("hex");
const config = "operation15-product-template";
const skills = JSON.parse(
  readFileSync(config + "/config/approved-skills.json"),
).entries;
const records = [
  [
    "ui-ux-pro-max",
    "design.md",
    "Invoicing dashboard and three targeted searches",
    "Generic sales suggestions diverge from B",
    "Keep local mono and sans, B palette",
    "Four captured stdout results and rendered comparison",
  ],
  [
    "frontend-design",
    "interface.md",
    "B desktop and phone",
    "Scheduled B outranks oldest A",
    "Retain the two distinct tasks",
    "Fresh 1440 and 390 screenshots",
  ],
  [
    "web-design-guidelines",
    "interface.md",
    "Bundled command and application files",
    "Theme metadata and autofill policy optional",
    "Documented tradeoffs without changing product",
    "Source locations, keyboard and axe checks",
  ],
  [
    "frontend-testing-debugging",
    "raw/priority.txt",
    "Two dated invoices in extracted ZIP",
    "A queue, B next, no log",
    "Retained B",
    "Playwright assertions and precommit.txt",
  ],
  [
    "security-best-practices",
    "security_best_practices_report.md",
    "JS, headers, storage and dependency inventory",
    "Local custody and advisory status remain open",
    "Require owner custody and dated coverage",
    "Static checks, byte comparison and full inventory reconciliation",
  ],
  [
    "test-driven-development",
    "raw/green.txt",
    "Isolated synthetic gate fixture",
    "Missing evidence passed old scaffold",
    "Added fail-closed gate",
    "Red assertion then green contract test",
  ],
  [
    "systematic-debugging",
    "process.md",
    "Managed file navigation",
    "Blocked before application load",
    "Preserved policy",
    "Two blocked attempts and same bytes over loopback",
  ],
  [
    "verification-before-completion",
    "raw/precommit.txt",
    "Candidate ZIP and private checkout",
    "Automated checks passed within scope",
    "Keep release gates separate",
    "Fresh command exits and hashes, committed head reported separately",
  ],
  [
    "security-threat-model",
    "threat.md",
    "Local ledger and custody boundaries",
    "Owner context pending",
    "Keep provisional",
    "Reviewed against controls and asset checklist",
  ],
].map(([name, file, input, finding, action, verification]) => {
  const e = skills.find((x) => x.name === name);
  const path = "workflows/" + file,
    instructions = e.localPath + "/SKILL.md";
  return {
    name,
    mode: "manual",
    status: name === "security-threat-model" ? "partial" : "executed",
    discovered: false,
    invoked: false,
    instructions,
    instructionHash: hash(instructions),
    revision: e.revision,
    input,
    finding,
    action,
    verification,
    path,
    sha256: hash(path),
  };
});
const report = "workflows/workflow-evidence.json";
if (process.argv.includes("--record"))
  writeFileSync(report, JSON.stringify(records, null, 2) + "\n");
assert.deepEqual(JSON.parse(readFileSync(report)), records);
const temp = mkdtempSync(join(tmpdir(), "review-check-"));
try {
  cpSync(config, temp, { recursive: true });
  cpSync("workflows", join(temp, "workflows"), { recursive: true });
  cpSync(report, join(temp, "workflow-evidence.json"));
  const result = spawnSync(process.execPath, ["scripts/qa.mjs"], {
    cwd: temp,
    encoding: "utf8",
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /security-threat-model incomplete/);
  console.log(
    result.stdout.trim(),
    "\nExpected stop: security-threat-model incomplete. Gate exit 1.",
  );
} finally {
  rmSync(temp, { recursive: true, force: true });
}
