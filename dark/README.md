# Dark Fintech · private engineering review

Product base `cc8e6e42164ea095766be8ab10d98aae253c967d`. [Approved direction B](https://github.com/EldersMahithSheshan/InvoiceChase/tree/e9b634592ee39f0363e6e554c71752963f4e0823/prototypes) remains separate. All examples are fictional. The left, center and right columns show the previous app, B and the working build respectively.

[360](compare-360.png) · [390](compare-390.png) · [768](compare-768.png) · [1024](compare-1024.png) · [1440](compare-1440.png)

![Previous app, B and live desktop side by side](compare-1440.png)
![Previous app, B and live mobile side by side](compare-390.png)

[Before](before/) and [after](after/) include all five widths for each state. The original B only specifies the register. Re-rendered its pinned HTML and CSS locally for first-view comparisons. The application runs through the extracted preview at /InvoiceChase/. The register uses 18 December 2026 and the same eight invoices, five overdue. LKR 456,000.00 outstanding and 246,500.00 overdue. USD 2,630.00 outstanding and 1,730.00 overdue. The live register retains cents, explicit Details actions, Add invoice and access to all original views. The chart counts open sent invoices in three disjoint groups. Detailed aging still reports amounts in separate currencies. The side queue takes the four oldest overdue items after excluding the next reminder. It uses the existing draft composer.

At 1440 the rail, register and queue share the viewport. At 1024 the rail stays and the draft moves above the register to preserve the action columns. At 768 navigation moves to the top. Both phone widths use Menu, paired balances, a single next reminder and the invoice track. Large currency values switch to stacked summaries. The additional states cover first use, the five visible fields, draft review, a 25,000 LKR receipt, duplicate-number error with focus and a long client with a 999,999,999.99 LKR invoice. B supplied no mockups for these states. Manual project references followed [root guidance](../AGENTS.md). No native skill invocation.

## Preview and testing

[Windows ZIP](InvoiceChase-Windows.zip) SHA-256 `b87bc55f162bde9b4f79f92079311cb0dddadb4f76902d5c7eeb1c6283469c6a`. Extract to a new folder and open index.html using a fresh Edge or Chrome profile. Follow START.txt with synthetic values only. Managed Linux Chromium returned ERR_BLOCKED_BY_ADMINISTRATOR for direct file navigation. Do not override device policy. The application and service worker matched the fresh build byte for byte, both licences matched and START.txt matched pilot/START.txt. No engineering material in the package.

On the existing reviewed toolchain run from repository root with BUILD_DIR set to the absolute extracted directory. VERIFY_ONLY keeps evidence unchanged.

    npm run build
    npm test
    node pilot/check.js
    VERIFY_ONLY=yes node dark/render.js after
    node pilot/static.js
    python3 pilot/history.py

- Candidate bytes passed nine Node groups, mobile touch first use, the main browser journey, pilot stress and the B comparison workflow. Checks covered offline reload, zero observed unexpected app requests, mocked handoffs, payments through settlement, CSV and JSON, migration, alerts, calendar, keyboard, queue recipient, aging and error focus. No real handlers opened.
- 57 automated axe runs across the candidate (16 core, six pilot, 35 comparison) reported zero violations. The initial queue name mismatch was resolved by using visible names with a shared description. The initial 1024 large total split was resolved with additional space. Alignment checks now measure the rail and workspace boundary and the stacked total labels. Column and touch checks remain. No page or open-dialog overflow in the comparison run.
- Managed Chromium 156.0.8078.79, uncalibrated 4× CPU throttling. Pre-commit packaged run peaked at 38.4 ms for five offline 500-invoice full dashboard layouts against a 100 ms target. Separate render p95 was 20.5 ms.
- No schema, dependency, transport or persistence changes. Dynamic labels use the existing escape and validation paths. Only computed numeric counts enter SVG geometry. CSP hashes, worker, dependency metadata, licence allowlist, signature checks, Gitleaks 8.30.1 and formatting passed. No reviewed dated advisory database for the entire lock including bundled dev-tagged Papa Parse. No advisory clearance or Lighthouse result.
- Native Windows, iPhone, system clipboard, external apps, permission prompts, screen readers and actual 200% browser zoom remain manual. The 720 CSS px DPR 2 check is a reflow approximation. No full WCAG claim. Repeat add, reload, draft, partial payment and JSON restore with synthetic data on each intended device. Check offline reload only after the service worker activates on an approved secure origin. No hosting configured.

Keep private. Independent Muse design and functional review, real-device verification and owner release authorization remain open.
