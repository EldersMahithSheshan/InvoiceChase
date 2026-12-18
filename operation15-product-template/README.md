# Operation 15 private product template

Copy this directory into a new authorized private checkout only. Replace the project fields in docs/requirements.md and design/DESIGN.md before building. Keep delivery files separate from engineering material. No package install, hooks or live workflows are included.

The reviewed local skills are installed once at the parent repository root to avoid duplicate auto-discovery. To materialize a standalone private copy before moving this directory, run the following from the parent after reviewing the paths.

    sha256sum --check toolkit/installed.sha256
    cp -R .agents/skills/. operation15-product-template/.agents/skills/

Preserve notices and the policy files. Do not assume discovery. Verify explicit skill names in the active Codex picker after reopening the authorized workspace. Skip any unavailable capability and record the gap. This template does not install executables.

Run node scripts/qa.mjs from the standalone root to validate the scaffold and evidence records. Adapt each test plan and record actual application checks, including blockers, separately. The example is intentionally manual.

## Required private evidence

Run node scripts/qa.mjs from this root. A fresh scaffold intentionally exits nonzero until evidence exists. The scope list in config/quality-gates.json includes the nine reviewed candidates. Decide applicability individually. Other tools require separate approval. The installation inventory describes the originating pilot, so verify local availability independently.

Supply workflow-evidence.json as an array with one object per configured name. Always record boolean discovered and invoked for the native registry. Use status executed, mode manual (invoked false) or native (both true), nonempty input, finding, action and verification text, relative local output path in path and its lowercase SHA-256 in sha256. Native also requires surface, selectedPath, selectionProof and selectionSha256 for a recorded selection artifact. Use status not-applicable only for a genuinely excluded scope with reason, decision reference and invoked false. Review all decisions and artifact contents against the exact revision. Structural checks cannot authenticate assertions. Blocked or partial records fail. No evidence ships in product output.
