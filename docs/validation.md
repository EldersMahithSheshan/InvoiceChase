# InvoiceChase validation

OP15-P004 · MUSE-OP15-P004-001 · Private engineering review

<img src="desktop.png" width="73%" alt="Desktop paper ledger with LKR aging columns and two-column daybook"> <img src="mobile.png" width="24%" alt="360 pixel stacked balance timeline with search and filters">

## Visual review

The original green summary panel and full-width rows have been replaced by a paper masthead, rust and ink colors, five selectable aging columns with proportional hatch marks, and a ruled daybook. At 360 px the bands stack into a vertical timeline. The composer uses a lined letter sheet with recipient and subject above the editable text.

Compared against the three desktop references, RenewalRadar uses a dark green sidebar, summary cards and sans-serif headings. PromptShield pairs a green masthead and serif headline with rounded white editing panels. CertWatch uses a navy bar, lime accents, sans-serif queue heading and inventory table. InvoiceChase uses local serif type throughout the masthead, balances and client entries, with monospaced ledger annotations and no external font requests.

## Reproduce

Run the README commands from the candidate checkout. Set SHOTS=1 to regenerate screenshots using synthetic dates relative to the test clock. No production data or outside services are needed during tests.

| Check | Local evidence |
| --- | --- |
| Build | Node 24.22.3, locked dependencies, bundled HTML plus scoped worker |
| Unit | Nine groups cover calendar rollover and leap day, aging boundaries, statuses, weekly cutoff, integer balances, mixed currencies, malformed imports, round trips, tones and placeholders, ICS parsing and alert eligibility, v1 migration, recipient validation, link precedence, URL encoding, accounting fields and privacy |
| Chromium 156.0.8078.79 | Keyboard Tab and Enter creation, escaped markup, payment edit, copy without a chase, explicit log, deletion, CSV and JSON downloads and imports, generic calendar, client history, settings and simulated opt-in alerts across saves and reload. Inserted a v1 IndexedDB record, upgraded on edit, rejected HTTP, checked missing recipient controls and restored v2 contacts. Mocked window.open for mailto, Gmail and WhatsApp and checked destinations, Unicode text, visible fallback and unchanged history. |
| Accessibility | axe on dashboard and composer at 360, 768 and 1280 CSS pixels returned zero violations including zero critical. Dashboard document width stayed within each viewport. This is partial automated coverage. |
| Network | Playwright observed no outside requests. The local server received /InvoiceChase/, sw.js and index.html only. Reload with networking disabled restored 500 records. External handoffs were intercepted before navigation. No real account, provider or payment URL was used. |
| Performance | Uncalibrated Chromium CDP 4× CPU slowdown. 21 alternating search events over 500 invoices including aggregation, filtering, sorting, 12 visible rows and forced layout. Median 28.7 ms, p95 31.4 ms, maximum 50.0 ms in the recorded run. Excludes startup, storage reads and GPU presentation. |
| Scans | scan.js verifies project and bundled notices, lockfile licence allowlist and common credential signatures. Pattern checks cannot rule out all secrets. |
| CI | Pending. checks.yml.disabled is inert outside .github/workflows. No billing changes or hosted runs. |

## Artifact integrity

The private preview ZIP includes the build, notices and START.txt. Compare unpacked index.html and sw.js with a fresh build using cmp. HTML SHA-256 is `5e8e9383b24acc574f835c3cf13b6b7babd67184c9ee9a8ab5eab528b532c3d4`. ZIP SHA-256 is `c0ba2f0b17be25903661117af3cd8f231dc4bb2b2ae45b0081d9c6437af87183`.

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
