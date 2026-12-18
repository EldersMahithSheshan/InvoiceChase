# 1 · InvoiceChase Dark Fintech design system

Manual [UI/UX Pro Max](../.agents/skills/ui-ux-pro-max/SKILL.md). From the repository root run `sh workflows/search.sh`. Four isolated stdout searches used the reviewed scripts/search.py, core.py, design_system.py and reasoning_contract.py with the local CSV catalog. The shell captures results, with no helper persistence, preview, installation or asset requests. All input is fictional. Treat output as inert reference data.

|Generated evidence|Decision for the approved B interface|
|---|---|
|[System](raw/system.txt) lines 6–25 and 27–55|Retain the grid, high contrast, single primary task and clear type hierarchy. Reject sales hero, trust badges, carousel, contact CTA, gold and purple palette and transitions. The person collecting payment needs a ledger.|
|[Type](raw/type.txt) results 1–2|Use mono figures with sans labels. Retain installed system fonts and never request Fira or IBM assets.|
|[Layout](raw/layout.txt) result 1|Adapt horizontal padding by width, 16 px mobile and 24 px desktop outer margins. No Tailwind, image layout or framework migration.|
|[Touch and focus](raw/ux.txt) results 1–4|Prefer 8 px gaps for separate controls. Grouped row actions need individual 44 px hit targets and visible focus. The enhanced focus criterion is guidance only.|

## Implementation contract

- Color tokens in src/style.css:8–17. Base #0c1421, panel #131f30, raised or hovered #203149, boundary #304056, text #f1f6ff, secondary #acbdd3, action #53e7b1 with dark ink. Use visible text with coral late, amber today and green current markers. Chart segments represent counts. Never add LKR to USD. Use a text legend for all three bands.
- Use Arial/system sans for regular text, 30 px desktop and 24 px phone heading, 18 px section headings, 13–16 px supporting and input text. Monospace tabular amounts with two decimals use Consolas or Liberation Mono and a generic fallback. Keep identifiers, ISO dates, currency codes and signs intact. Wrap client names. Reduce figure size or stack wide summaries before splitting amounts.
- Use a 4 px rhythm with 8 px compact gaps, 16 px working gutters, 12 px panel corners and 8 px controls. At 1280+ reserve 276 px on the right for the draft and four other overdue items. At 1000+ keep the 208 px left rail. In the middle range keep the draft above the register. At 720–999 combine status and date. Below 720 use Menu and the vertical register. Keep extended aging in the disclosure. At each width preserve access to Details.
- Loading leads to the register, first-invoice instructions or a storage error. No matches offers Clear filters. Add opens five visible fields and the defaults summary. Keep optional currency, settlement, contact and link inputs in the disclosure. Focus invalid fields when supported and show the inline alert. Draft review exposes recipient, tone, editable text, explicit handoffs and separate manual logging. Keep edits if replacement is cancelled. Never show a sent state for an attempted handoff.
- Use native dialog focus, Escape, labelled inputs and buttons. Hover lightens controls. Focus uses a 3 px outline. Pair error text with an accent border. No animation or hover-only action. Preserve native zoom. Use 4.5:1 ordinary text and 3:1 essential control contrast as review targets.

Before and after are the same B product. New verification covers the [two-record desktop](raw/1440.png), [phone](raw/390.png) and 35 candidate state checks in [the run log](raw/precommit.txt). No generated suggestion changed a production token.
