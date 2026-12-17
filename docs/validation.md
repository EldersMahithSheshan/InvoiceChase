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

The prior paper design used a large masthead, five aging columns, visible filters and a lined letter. This revision uses a single-column mobile list, one violet accent, system type, 4/8 px spacing and a single filled Add invoice button. Only outstanding, overdue and the next reminder lead the list. Aging and search expand on demand. Menu holds clients, settings and data tools. The editor puts the tone and recipient first and follow-up logging last.

## Reproduce

Run the README commands from the candidate checkout. Set SHOTS=1 to regenerate screenshots using synthetic dates relative to the test clock. No production data or outside services are needed during tests.

| Check | Local evidence |
| --- | --- |
| Build | Node 24.22.3, locked dependencies, bundled HTML plus scoped worker |
| Unit | Nine groups cover calendar rollover and leap day, aging boundaries, statuses, weekly cutoff, integer balances, mixed currencies, malformed imports, round trips, tones and placeholders, ICS parsing and alert eligibility, v1 migration, recipient validation, link precedence, URL encoding, accounting fields and privacy |
| Chromium 156.0.8078.79 | Keyboard Tab and Enter creation, escaped markup, payment edit, copy without a chase, explicit log, deletion, CSV and JSON downloads and imports, generic calendar, client history, settings and simulated opt-in alerts across saves and reload. Inserted a v1 IndexedDB record, upgraded on edit, rejected HTTP, checked missing recipient controls and restored v2 contacts. Mocked window.open for mailto, Gmail and WhatsApp and checked destinations, Unicode text, visible fallback and unchanged history. |
| Accessibility | 14 axe scans returned zero violations, including contrast. Six covered dashboard and composer at 360, 768 and 1280 CSS pixels. Eight at 360 covered empty, add, optional fields, reminder, menu, data tools, settings and mixed balances. No horizontal overflow or visible controls below 44 × 44 CSS px in the eight mobile checks. Verified Tab focus outline, dialog heading focus, Enter submission and Escape focus return. Automated checks do not certify full WCAG compliance. |
| Network | Playwright observed no outside requests. The local server received /InvoiceChase/, sw.js and index.html only. Reload with networking disabled restored 500 records. External handoffs were intercepted before navigation. No real account, provider or payment URL was used. |
| First load | Fresh 360 px loopback context, unthrottled and uncalibrated. One run measured 102.4 ms to load event, 140.6 ms to local ledger ready, 148 ms to first contentful paint and zero initial layout shift through that sample. |
| Full render | Uncalibrated Chromium CDP 4× CPU slowdown. Five offline reloads with 500 invoices measured 33.5, 28.4, 34.6, 32.2 and 30.7 ms. Timing starts after storage read and validation and includes aggregation, filtering, sorting, 12 visible rows and synchronous forced layout. Excludes GPU presentation. |
| Search | Same CPU setting. 21 alternating search events through layout. Median 17.4 ms, p95 25 ms, maximum 30.8 ms. Filtering reuses whole-ledger totals. |
| Scans | scan.js verifies project and bundled notices, lockfile licence allowlist and common credential signatures. Pattern checks cannot rule out all secrets. |
| CI | Pending. checks.yml.disabled is inert outside .github/workflows. No billing changes or hosted runs. |

## Artifact integrity

The private preview ZIP includes the build, notices and START.txt. Compare unpacked index.html and sw.js with a fresh build using cmp. HTML SHA-256 is `7bb98e4675ee203df3b401e69ce7d94a40d44a60cb4f2dba9196b5844ce3690f`. ZIP SHA-256 is `d6cfcc8e6479e4c06c52652009752b191e4aedd488ef611cb035f8eecdf5fbd8`.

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
