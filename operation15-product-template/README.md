# Operation 15 private product template

Copy this directory into a new authorized private checkout only. Replace the project fields in docs/requirements.md and design/DESIGN.md before building. Keep delivery files separate from engineering material. No package install, hooks or live workflows are included.

The reviewed local skills are installed once at the parent repository root to avoid duplicate auto-discovery. To materialize a standalone private copy before moving this directory, run the following from the parent after reviewing the paths.

    sha256sum --check toolkit/installed.sha256
    cp -R .agents/skills/. operation15-product-template/.agents/skills/

Preserve notices and the policy files. Do not assume discovery. Verify explicit skill names in the active Codex picker after reopening the authorized workspace. Skip any unavailable capability and record the gap. This template does not install executables.

Run node scripts/qa.mjs from the standalone root to validate the scaffold only. Adapt each test plan and record actual application checks, including blockers, separately. The example is intentionally manual.
