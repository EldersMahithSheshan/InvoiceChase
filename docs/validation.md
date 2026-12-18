# InvoiceChase validation

OP15-P004 · MUSE-OP15-P004-001 · Private engineering review

<img src="desktop.png" width="73%" alt="Outstanding and overdue LKR balances above the next reminder and six invoices"> <img src="mobile.png" width="24%" alt="360 pixel single-column invoice list with a primary Add invoice button">

## First use at 360 × 800

Automated Chromium touch emulation, fresh browser context and synthetic data. This records the path available to a new user. No physical-device or unaided human usability study was performed.

| Step | Interaction | Observed result |
| --- | --- | --- |
| Start | Tap Add invoice | Five visible fields. No setup required. |
| Enter details | Tap and type Fable Print, TEST-1, 5000 and books@example.invalid | Leave the fifth field, due date, at today plus 30 days. LKR, Sent and today's issue date are visible. Optional fields stay collapsed. |
| Save | Tap Save invoice | One open invoice. No external handoff. |
| Pick invoice | Tap the invoice | The editor shows tone, recipient and message directly. |
| Review | Select Direct and check the message | The synthetic address and LKR 5,000.00 are present. No unresolved placeholders. |
| Choose method | Tap Email | Exactly one intercepted mailto URL with the reviewed text. Visible unconfirmed status and Copy text fallback. No contact logged. |

Eight scripted taps through the draft request, including four field-focus taps, plus one native select operation. The count excludes typing and device-specific picker or keyboard interactions. After saving, the path is one invoice tap, one tone selection and one method tap. A second invoice confirmed separate USD 23.00 and LKR 5,000.00 totals.

## Visual review

The desktop header, overview and register share a common left and right edge. CertWatch’s desktop reference informed the navigation hierarchy and alignment. InvoiceChase retains violet accents, separate currency totals, the next reminder and direct access to editable drafts. The tablet layout places future due dates below the status and the next reminder below both currency totals. Phones keep a single column and the compact Menu.

| CSS viewport | Content width | Side margins | Audit of six synthetic records |
| --- | --- | --- | --- |
| 1280 | 1120 px | 80 px | All rows 77 px high. Largest measured alignment difference below 0.02 px. |
| 768 | 704 px | 32 px | All rows 77 px high. Visible column edges matched their labels. |
| 360 | 328 px | 16 px | Open rows 127–128 px, paid row 87 px. No horizontal overflow. |

The desktop test compares the client, date, status, amount and action edges with their column labels and checks the top edges of the two total amounts. The add form has two aligned pairs, a 16 px column gap and a full-width email field. The dashboard target-size check covers all three widths. Layout measurements describe the synthetic fixture. Longer client names can wrap.

[Empty desktop](empty.png) · [Five-field form](add.png) · [Tablet](tablet.png) · [Reminder](letter.png)

## Reproduce

Run the README commands from the candidate checkout. Set SHOTS=1 to regenerate screenshots using synthetic dates relative to the test clock. No production data or outside services are needed during tests.

| Check | Local evidence |
| --- | --- |
| Build | Node 24.22.3, locked dependencies, bundled HTML plus scoped worker |
| Unit | Nine groups cover calendar rollover and leap day, aging boundaries, statuses, weekly cutoff, integer balances, mixed currencies, malformed imports, round trips, tones and placeholders, ICS parsing and alert eligibility, v1 migration, recipient validation, link precedence, URL encoding, accounting fields and privacy |
| Chromium 156.0.8078.79 | Keyboard Tab and Enter creation, escaped markup, payment edit, copy without a chase, explicit log, deletion, CSV and JSON downloads and imports, generic calendar, client history, settings and simulated opt-in alerts across saves and reload. Inserted a v1 IndexedDB record, upgraded on edit, rejected HTTP, checked missing recipient controls and restored v2 contacts. Mocked window.open for mailto, Gmail and WhatsApp and checked destinations, Unicode text, visible fallback and unchanged history. |
| Accessibility | 16 core and 6 additional stress-layout axe scans returned zero violations, including contrast. Two covered desktop empty and add states. Six covered dashboard and composer at 360, 768 and 1280 CSS pixels. Eight at 360 covered empty, add, optional fields, reminder, menu, data tools, settings and mixed balances. No horizontal overflow or visible controls below 44 × 44 CSS px in the eight mobile checks. Verified Tab focus outline, dialog heading focus, Enter submission and Escape focus return. Automated checks do not certify full WCAG compliance. |
| Network | Playwright observed no outside requests. The local server received /InvoiceChase/, sw.js and index.html only. Reload with networking disabled restored 500 records. External handoffs were intercepted before navigation. No real account, provider or payment URL was used. |
| First load | Fresh 360 px loopback context, unthrottled and uncalibrated. One run measured 108 ms to load event, 131.2 ms to local ledger ready, 136 ms to first contentful paint and zero initial layout shift through that sample. |
| Full render | Uncalibrated Chromium CDP 4× CPU slowdown. Five offline reloads with 500 invoices measured 26.8, 26.8, 24, 29.1 and 23.2 ms. Timing starts after storage read and validation and includes aggregation, filtering, sorting, 12 visible rows and synchronous forced layout. Excludes GPU presentation. |
| Search | Same CPU setting. 21 alternating search events through layout. Median 11.4 ms, p95 12.8 ms, maximum 14.1 ms. Filtering reuses whole-ledger totals. |
| Scans | scan.js verifies project and bundled notices, lockfile licence allowlist and common credential signatures. Pattern checks cannot rule out all secrets. |
| CI | Pending. checks.yml.disabled is inert outside .github/workflows. No billing changes or hosted runs. |

## Artifact integrity

The private preview ZIP includes the build, notices and START.txt. Compare unpacked index.html and sw.js with a fresh build using cmp. HTML SHA-256 is `6e1e99a03b7f51d223d962190556c16f8bc4f283cc0c6d931ddefd78bf381723`. ZIP SHA-256 is `05ea809dfb89c08443563060360bba9b06c41186a0d50b50c1505ee37aa3fd96`.

Managed Linux Chromium blocked direct file navigation with ERR_BLOCKED_BY_ADMINISTRATOR. After a clean rebuild both HTML and worker matched byte for byte. The browser suite served the extracted ZIP via loopback using BUILD_DIR set to its extracted directory. Windows double-click, real phones, actual notifications, screen readers and native mail and calendar handlers, real clipboard permissions and external app behavior remain unverified.

## Android phone checklist

1. Use a test Android phone with Chrome and a trusted computer with USB debugging already available. Extract the ZIP. On the computer run `python -m http.server 8765 --bind 127.0.0.1 --directory dist` from the built checkout, or substitute the extracted directory. Use Chrome remote devices port forwarding over USB from device port 8765 to localhost:8765. Open http://localhost:8765/ on the phone. No LAN binding or public host is needed.
2. Use only the two sample rows from the README, or type equivalents. Review then cancel once, confirm the ledger stays empty and repeat to import. Check portrait and landscape, larger text, focus, scrolling and the on-screen keyboard.
3. Record LKR 2000 against DEMO-1. Expect LKR 10000.50 remaining and USD 325 separately. Set a next chase today. Inspect aging and the client summary.
4. Edit and copy a reminder. Use books@example.invalid and +12025550123 to check recipient visibility and draft controls. Keep live handoffs closed. Confirm history stays empty until explicitly logged. Inspect the generic calendar locally without syncing it.
5. Enable alerts if supported. Check for at most one generic alert across reloads and disable again. After the worker activates disconnect forwarding and reload offline. Verify records persist, then back up, delete one and restore the JSON.
6. Stop the server, remove forwarding and revoke test debugging access. Record OS, browser version and any failures. Keep screenshots synthetic.


## iPhone checks

The Android USB forwarding procedure does not apply to iOS. No iPhone was available. With a private, owner-approved local test origin available in Safari, repeat steps 2–5 above using only synthetic data. Check focus with VoiceOver, keyboard dismissal, safe areas, text zoom, the share sheet and local file selection. Verify offline reload only on a secure origin after service worker activation. Do not treat Files preview as a Safari storage or offline test. Leave live handoffs and calendar sync off.
