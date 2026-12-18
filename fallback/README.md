# InvoiceChase private reference review

Base e12c84fe4c131cab2d5d0e7649df27ed62da8669 on codex/invoicechase-toolkit-validation. Product baseline 6d19e1c5809760c1b4a44e3f16e2f449175bac03. The Cloud Codex skills.list catalog across all pages exposed none of the nine project skills with the checkout at /workspace/InvoiceChase. No native picker selection, invocation or skill output. No refresh control was available. [Root guidance](../AGENTS.md) documents a manual fallback. The template is separate. The [installation matrix](../operation15-product-template/config/approved-skills.json) and file hashes are unchanged.

## What the renders showed

|Width|Original register|Revised register|
|---|---|---|
|360|[Before](before/register-360.png)|[After](after/register-360.png)|
|390|[Before](before/register-390.png)|[After](after/register-390.png)|
|768|[Before](before/register-768.png)|[After](after/register-768.png)|
|1024|[Before](before/register-1024.png)|[After](after/register-1024.png)|
|1440|[Before](before/register-1440.png)|[After](after/register-1440.png)|

[Original](before/) and [revised](after/) folders also include empty, add and reminder states at every width. Dates fixed at 18 December 2026. Each view uses the same synthetic invoices as the pilot stress test. The empty and add screenshots match byte for byte. The five visible fields, prominent Add action, dark desktop navigation, tabular aligned balances and violet action treatment already give the register a coherent hierarchy. The long reminder requires vertical scrolling on small screens. Keep the review text and handoff disclosure accessible above the action.

1. At 360 the invoice number and separator wrapped alone after a long name. The tablet strip also split the reference. [Frontend Design](../.agents/skills/frontend-design/SKILL.md) lines 16–33 informed the decision to use actual invoice metadata for structure. [UI/UX Pro Max](../.agents/skills/ui-ux-pro-max/SKILL.md) lines 58–81 informed mobile reflow, focus and target checks. In src/style.css the reference now wraps independently of the client, with the tablet action spanning three lines of content. One button remains.
2. The original “Next reminder” showed 2026-11-13 despite no follow-up being set. With two currency totals above and a long client, users had to locate the individual balance below. In src/app.js the button now identifies the date as Due or Follow-up and shows the outstanding amount using existing minor-unit balance and currency formatting. [Web Design Guidelines](../.agents/skills/web-design-guidelines/SKILL.md) and [local command](../.agents/skills/web-design-guidelines/references/command.md) lines 29–35 and 68 informed focus and tabular figures. No change to selection order, storage, migrations, logging or handoffs.

## Reproduce on an approved checkout

Verify hashes and extract each ZIP to a fresh directory. Use its absolute path for BUILD_DIR. Before editing run the original preview first. Review the images, then repeat against the candidate. Only use synthetic data.

    sha256sum --check toolkit/installed.sha256
    BUILD_DIR=/tmp/fbbase node fallback/render.js before
    BUILD_DIR=/tmp/fbbase node browser.js
    npm run build
    export BUILD_DIR=/tmp/fbnew
    node fallback/render.js after
    npm test
    node pilot/check.js
    node pilot/static.js
    python3 pilot/history.py

Original pilot/InvoiceChase-candidate.zip SHA-256 05ea809dfb89c08443563060360bba9b06c41186a0d50b50c1505ee37aa3fd96. [Candidate ZIP](InvoiceChase-Windows.zip) SHA-256 c38a2e09951c6e26895046f9970933bc9350140365998adc2dc3cc2feb8d6de7. Extracted index.html, sw.js and both licences matched dist. START.txt matches pilot/START.txt. Direct file navigation returned ERR_BLOCKED_BY_ADMINISTRATOR. Browser evidence uses the extracted files at loopback /InvoiceChase/.

## Results on candidate bytes

- Nine unit groups passed. Mobile first use, main browser journey, pilot stress and paired render checks passed. Keyboard Tab, 3px focus, Enter, Escape, error focus, offline reload, mocked handoffs, imports, migration, separate LKR/USD totals and partial to full settlement covered. No unexpected external requests observed. The first follow-up test missed the mobile Menu step. Corrected the test and verified the scheduled date, USD 124.99 remaining after 75.01 paid and a 50-character reference at 360.
- 22 axe checks reported zero violations. Responsive overflow, reduced motion, touch targets and 720 CSS px at DPR 2 passed. Native 200% zoom, screen readers, physical iPhone, Windows opening and native handlers remain unverified. No WCAG certification.
- Chromium 156.0.8078.79 on managed Linux, uncalibrated 4× CPU throttle. Five offline 500-invoice full layouts peaked at 28.3 ms original and 30.1 ms candidate against 100 ms. Separate render p95 was 12.9 and 19.7 ms. Single runs cannot establish a trend.
- Reference strings remain escaped, dates validated and balances formatted by existing functions. No new input, storage writes, transport or dependencies. Licence, secret patterns, CSP hashes, worker, registry and integrity metadata checks passed. Existing local Gitleaks 8.30.1 found no secrets in extracted files. No approved dated advisory database for the complete lock including development packages and bundled Papa Parse. No advisory verdict. No operable bundled DevTools Lighthouse panel exposed by this headless test surface. No Lighthouse scores. Impeccable remains withheld for the engine provenance and offline constraints in the [prior review](../toolkit/REPORT.md).

Private review only. Keep evidence and engineering guidance outside public exports. Independent design review pending.
