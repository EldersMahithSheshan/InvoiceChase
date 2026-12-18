# 7 · Test Driven Development

[Local instructions](../.agents/skills/test-driven-development/SKILL.md). Isolated synthetic contract demonstration for the private template only. No product regression was observed or invented. [Test](gate.test.mjs) copies the scaffold to temporary storage and creates only synthetic proofs. Expected contract is that QA cannot report success without verified workflow evidence.

1. [Red](raw/red.txt) ran before editing the template. Exit 1 was the intended assertion that missing evidence must stop QA. The previous script returned zero after checking file presence.
2. Added the minimal evidence contract to [qa.mjs](../operation15-product-template/scripts/qa.mjs) and [configured decisions](../operation15-product-template/config/quality-gates.json). [Green](raw/green.txt) exited zero. Fifteen cases include two synthetic approvals and thirteen rejections including absent file, partial, blocked, duplicate, missing digest evidence, invalid native claims and unsupported exclusion.
3. Formatted and reran using the same command, `node --test workflows/gate.test.mjs`. The clean template itself intentionally fails without records. No synthetic workflow is recorded as actual native invocation. Humans still have to assess evidence and authorization.

# 8 · Systematic Debugging

[Local instructions](../.agents/skills/systematic-debugging/SKILL.md) and [root cause tracing](../.agents/skills/systematic-debugging/root-cause-tracing.md). The inherited Dark Fintech notes reported direct file opening blocked. [Current trace](raw/priority.txt) reproduces that outcome twice using the actual extracted index in managed Chromium. Earliest divergence is page.goto before an invoice, worker or form exists.

Hypothesis: the managed browser rejects local file navigation. Compare the same index bytes in the same browser over the permitted loopback harness. It loaded the empty view, imported data, reviewed both drafts and restored state after reload. [Rebuild checks](raw/precommit.txt) ruled out an index mismatch. The observed failure belongs at the navigation boundary. The precise administrative rule was not inspected. No policy edits, bypass or shipping workaround. Product fix phase inapplicable to an externally enforced restriction. Native Windows opening still needs an allowed physical environment.

# 9 · Verification Before Completion

[Local instructions](../.agents/skills/verification-before-completion/SKILL.md). Evidence before claims. [Command sequence](verify.sh) stops on any unexpected exit. Set BUILD_DIR to a fresh extraction of dark/InvoiceChase-Windows.zip, then run `sh workflows/verify.sh` and `node workflows/priority.mjs` with that environment exported. The latter records the two UI captures. [Pre-commit run](raw/precommit.txt) identifies the base HEAD with pending evidence edits. Nine product groups, one template contract test, 57 candidate axe checks (16 browser, six pilot, 35 rendered), formatting, static, history and redacted Gitleaks completed. No external handoffs. The separate priority test passed. No changes to product behavior or package bytes. The exact committed revision and fresh post-commit results belong in the handoff to avoid a self-referential SHA.

Independent design review remains separate. Manual platform testing, native selection, device policy, owner context and dated advisory coverage remain unresolved. A successful build does not authorize publication.
