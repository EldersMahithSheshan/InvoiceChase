# 6 · Security Threat Model

## Executive summary

A private local ledger puts most trust in the device, the selected file and the person authorizing an export. Highest priority is preventing disclosure or loss of contact and financial records. This provisional model follows the [workflow](../.agents/skills/security-threat-model/SKILL.md), [format](../.agents/skills/security-threat-model/references/prompt-template.md) and [asset guide](../.agents/skills/security-threat-model/references/security-controls-and-assets.md).

## Scope and assumptions

Single-user local browser, no server account or processing backend. Current run uses synthetic data and no real handoffs. Shared profiles, backup custody and future hosting isolation have no independent owner confirmation. Workflow step 6 remains partial. Before operational use confirm who can access the browser and backup folder, and whether the intended origin will be exclusive to this app. Shared access raises the first risk. No service or deployment assumed.

## System model

### Primary components

src/app.js controls entry, rendering, review, storage and drafts. src/model.js manages validation, money, migration and exports. build.js packages code and src/sw.js serves the cached shell. Test tooling is separate from consumer runtime.

### Data flows and trust boundaries

Imported bytes and typed values cross into validated records. Stored data crosses back into rendered text. Downloads, clipboard, calendar, alerts and explicit draft links leave the private view. Build dependencies cross into distributed bytes under developer control.

#### Diagram

    local inputs → review and validation → IndexedDB ↔ register and drafts
    explicit review → files | clipboard | calendar | selected provider
    permission → generic alert
    locked dependencies → local build → ZIP → browser and offline shell

## Assets and security objectives

Keep recipients, notes, payment URLs, invoice totals and history confidential. Preserve currency, cents, settlement, scheduling and log integrity. Ensure a restorable ledger and an authentic application shell.

## Attacker model

### Capabilities

A shared device user may have profile access. A file supplier may provide inaccurate records. Selected external software can retain the content it receives. Build dependencies are trusted inputs requiring review.

### Non-capabilities

No backend account, privileged server operations or payment execution exists in scope. Device compromise and third-party retention policy are outside application control.

## Entry points and attack surfaces

Manual edits, import and restore, browser persistence, service worker update, downloadable reports, calendar, notifications, clipboard and provider handoffs. Developer tools and dependency changes are a separate release boundary.

## Top abuse paths

Unintended local disclosure, loss during replacement and mistaken recipient selection are credible in routine use. The following priorities concern consequences and defenses only.

## Threat model table

|Risk and priority|Likelihood and impact|Current evidence|Further control and owner|
|---|---|---|---|
|T1 local data or backup disclosure, high|Plausible on shared devices, whole ledger exposed|app.js 82–96,610–619, no hosted store|Owner controls profile, disk and backup access. Copies remain sensitive.|
|T2 data loss or inaccurate balances, high|Plausible during restore or browser clearing, wide impact|app.js 179–201,639–682 and model.js 111–208 validate and check revision|Owner retains prior JSON and checks totals after restore. No recovery guarantee.|
|T3 unintended disclosure, medium|Routine handoffs may expose one conversation|app.js 542–563,867–891 and model.js 307–329,363–394 limit destinations and require user action|Owner reviews recipient and sync policy. Keep generic alerts. Dates and clipboard history may persist.|
|T4 rendered imported content, medium|Lower likelihood with escaping, high impact within profile|app.js 27–71,246–279 and strict CSP|Engineering reviews each template change, preserves CI-independent local tests.|
|T5 dependency or stale shell integrity, medium pending review|Unknown likelihood, broad impact if installed|build.js, lock, sw.js 1–28, byte comparisons|Engineering verifies complete advisories and release provenance before reuse. Owner tests worker updates on intended origin.|

## Criticality calibration

High denotes potentially irreversible whole-ledger exposure or loss under plausible conditions. Medium reflects narrower scope, mitigating controls or unresolved likelihood. No quantified incidence or attack testing.

## Focus paths for security review

Review storage, imports and handoff boundaries first, then rendering, cache and build custody. [Static review](security_best_practices_report.md) maps each to file locations. All modeled entry points have a corresponding risk. Confirm deployment and custody assumptions before closing this assessment.
