# InvoiceChase · Three private design directions

[Desktop comparison](desktop.png) · [Phone comparison](mobile.png) · [Offline preview ZIP](InvoiceChase-directions.zip)

![A light invoice register, B dark dashboard and C warm aging board at 1440 pixels](desktop.png)
![Phone first views showing A invoice list, B reminder track and C draft above aging stages](mobile.png)

**Recommendation — C** for weekly chasing. The oldest balances sit together beside the next draft, making it easy to decide who needs a follow-up. Choose A if quick mobile lookups matter most.

|Direction|Full desktop|Full phone|Tradeoff|
|---|---|---|---|
|[A · Clean Light SaaS](A.html)|[1440](A-desktop.png)|[390](A-mobile.png)|Aligned amounts and a single draft action make individual invoices easy to find. Aging patterns take more scanning.|
|[B · Dark Fintech](B.html)|[1440](B-desktop.png)|[390](B-mobile.png)|Aging counts and an overdue queue support frequent monitoring. The denser desktop repeats some names.|
|[C · Aging Board](C.html)|[1440](C-desktop.png)|[390](C-mobile.png)|Stages expose urgency and the draft stays in context. Stacked stages take more phone scrolling.|

Extract the ZIP and open **index.html**. Select a direction and expand or collapse the draft. Navigation stays local. Presentation only, with no CRUD, dragging, persistence, sending or logging. If local files are blocked, use the PNGs. SHA-256 `be0b44f60249433f7b8a05e6766a3c3471360a6707aa0d8c414c2a8ae220c1db`.

All views show the same eight fictional open invoices on 18 December 2026. Two are 31+ days late, three are 1–30 days late and three are current including one due today. Outstanding LKR 456,000 and USD 2,630. Overdue LKR 246,500 and USD 1,730. Next up is Cedar & Finch INV-1041, LKR 148,000 due 6 November, 42 days late.

Playwright with managed Chromium tested the extracted files over loopback. From this folder run `PREVIEW=/absolute/extracted/path node check.mjs` with the existing reviewed tooling. The index and three designs passed 12 axe scans at 1440, 390 and 360 px, with no page overflow or observed external requests. Checked index links, Tab focus, Enter draft toggles and minimum 44 px control height. Sheets show the first 960 and 844 pixels respectively. Direct file opening returned ERR_BLOCKED_BY_ADMINISTRATOR. Native Windows and physical phones remain unverified. No WCAG certification, native skill invocation or production QA. Await owner selection before implementation.
