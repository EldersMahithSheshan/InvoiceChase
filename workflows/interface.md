# 2 · Frontend Design critique

[Manual reference](../.agents/skills/frontend-design/SKILL.md). The brief is to tell an operator who needs contact today while preserving exact currency and due-date context. Rebuilt B and examined the new fixed-date renders below against the [original matched comparison](../dark/compare-1440.png). No redesign was commissioned.

On desktop the overdue list starts with A while B is the larger emerald action. The order is credible because the draft explicitly says Follow-up 2026-12-18, and A remains available in Also overdue. The only 500.00 in the draft is labelled USD. The two large figures share a baseline even with very different lengths. The chart and legend separate counts from values. Two records leave space below the register. Filling this with more summaries would distract from the next contact.

On the 390 px phone, Menu replaces the rail and Add invoice remains in the title row. B’s next action appears above the disclosure while the older A heads the vertical track. Draft and Details stay distinct. The mono figures retain cents while plain labels and coral lateness text support scanning. A long name increases vertical cost. The [stress view](../dark/after/stress-360.png) shows why stacked balances matter. The reference cautions against generic dark dashboards. Here the three distinct jobs of currency summaries, draft review and aging justify the panel layout. Keep the selected design.

# 3 · Web Design Guidelines audit

[Manual wrapper](../.agents/skills/web-design-guidelines/SKILL.md) and [pinned rules](../.agents/skills/web-design-guidelines/references/command.md). Reviewed the native interface against the local categories. No remote retrieval.

- src/app.js:43–71,134,441 — low. Fields have names and wrapped labels but no explicit autocomplete or spellcheck policy. Search and phone examples omit the guideline’s ellipsis. Assess profile suggestions and code spelling on target browsers before changing defaults. No erroneous autofill observed.
- src/index.html:1 and src/style.css:8–17 — low. Native controls receive dark color-scheme. No browser theme-color metadata. Consider matching the browser chrome only after phone testing. The viewport screenshots cannot show OS chrome.
- src/app.js:324–349 and src/index.html:5–7 — advisory. Clickable invoice rows are buttons with visual column labels. The keyboard paths worked. Verify status and amount announcement order in a screen reader before considering semantic changes.
- src/app.js:128–159 and src/model.js:47–51 — retain private filters outside URL history and consistent ISO dates for financial comparison. The general URL and locale preferences conflict with privacy and cross-device consistency here. No conversion.
- src/app.js:353–377,462–467,597 and src/style.css:764–769 — retain visible focus, inline duplicate error, modal title focus and draft replacement confirmation. Existing render and keyboard tests passed. Long text, responsive spacing, motion and hover checked against the style source and stress suite. The register paginates at twelve. No server hydration, video, external fonts, gestures or image pipeline needs an intervention.

# 4 · Frontend Testing Debugging

[Workflow](../.agents/skills/frontend-testing-debugging/SKILL.md). Browser plugin not available in [catalog](raw/catalog.json). Used the documented regular Playwright fallback after checking package.json. Flow under test runs from /InvoiceChase/ through reviewed CSV import to scheduled B and oldest overdue A, then closes both drafts and reloads. [New script](priority.mjs) and [output](raw/priority.txt) use fresh managed Chromium on an ephemeral 127.0.0.1 port, fixed 18 December 2026. No product edit. The private report and captures are explicitly authorized. No framework overlay applies.

|Check|Result|
|---|---|
|Direct file|Blocked twice by the browser before rendering. See the debugging record.|
|Identity and first meaningful paint|InvoiceChase · Receivables, visible empty state, reviewed import populated two rows. No page or console errors on loopback.|
|Priority and currency|A due Nov 6, follow-up Dec 23, LKR 148,000. B due Dec 14, follow-up Dec 18, USD 600 less 100. B appeared next with USD 500. A was the only other overdue shortcut.|
|Interaction|Enter on the queue opened Cedar & Finch. At 390 Enter on the next button opened Northline Studio. Escape dismissed both. Reload preserved order and both IndexedDB logs stayed empty. No outside request observed.|
|Existing regression scripts|[Run](raw/precommit.txt) covered touch, Tab, Escape, focus, mixed currency, intercepted handoffs, offline reload and layout through browser.js, pilot/check.js and dark/render.js. The new test adds the previously missing divergent ordering case.|

No confirmed product defect justified changing B. The [prior screenshot set](../dark/after/) is baseline evidence only. Fresh renders follow.

![Two-invoice desktop with B scheduled first and A in the overdue queue](raw/1440.png)
![Phone showing the same B draft above A and B in due order](raw/390.png)
