# InvoiceChase validation

OP15-P004 · MUSE-OP15-P004-001 · Private engineering review

<img src="desktop.png" width="73%" alt="Synthetic desktop test with Fable Print overdue and Fold Studio partially paid"> <img src="mobile.png" width="24%" alt="360 pixel test of stacked LKR balances and invoice filters">

## Reproduce

Run the README commands from the candidate checkout. Set SHOTS=1 to regenerate screenshots using synthetic dates relative to the test clock. No production data or outside services are needed during tests.

| Check | Local evidence |
| --- | --- |
| Build | Node 24.22.3, locked dependencies, bundled HTML plus scoped worker |
| Unit | Five groups cover calendar rollover and leap day, aging boundaries, statuses, weekly cutoff, integer balances, mixed currencies, malformed imports, round trips, tones and placeholders, ICS parsing and alert eligibility |
| Chromium 156.0.8078.79 | Keyboard Tab and Enter creation, escaped markup, payment edit, copy without a chase, explicit log, deletion, CSV and JSON downloads and imports, generic calendar, client history, settings and simulated opt-in alerts across saves and reload |
| Accessibility | axe on dashboard and composer at 360, 768 and 1280 CSS pixels returned zero violations including zero critical. Dashboard document width stayed within each viewport. This is partial automated coverage. |
| Network | Playwright observed no outside requests. The local server received /InvoiceChase/, sw.js and index.html only. Reload with networking disabled restored 500 records. Mail handoff deliberately excluded. |
| Performance | Uncalibrated Chromium CDP 4× CPU slowdown. 21 alternating search events over 500 invoices including aggregation, filtering, sorting, 12 visible rows and forced layout. Median 18.6 ms, p95 23.7 ms, maximum 25.8 ms in the recorded run. Excludes startup, storage reads and GPU presentation. |
| Scans | scan.js verifies project and bundled notices, lockfile licence allowlist and common credential signatures. Pattern checks cannot rule out all secrets. |
| CI | Pending. checks.yml.disabled is inert outside .github/workflows. No billing changes or hosted runs. |

## Artifact integrity

The private preview ZIP includes the build, notices and START.txt. Compare unpacked index.html and sw.js with a fresh build using cmp. HTML SHA-256 is `b4170f18ec3b1dd33f4d17d1857b62d3fc410f0ca5cac2d110e5a70ab302f884`. ZIP SHA-256 is `ad1437336336568e5b971e5f5f1e1ebde192e91b630013625627bf9f46117687`.

Managed Linux Chromium blocked direct file navigation with ERR_BLOCKED_BY_ADMINISTRATOR. The browser suite exercised the same built HTML over loopback. Windows double-click, real phones, actual notifications, screen readers and native mail and calendar handlers remain manual checks.

## Real phone checklist

1. Use a test Android phone with Chrome and a trusted computer with USB debugging already available. Extract the ZIP. On the computer run `python -m http.server 8765 --bind 127.0.0.1 --directory dist` from the built checkout, or substitute the extracted directory. Use Chrome remote devices port forwarding over USB from device port 8765 to localhost:8765. Open http://localhost:8765/ on the phone. No LAN binding or public host is needed.
2. Use only the two sample rows from the README, or type equivalents. Review then cancel once, confirm the ledger stays empty and repeat to import. Check portrait and landscape, larger text, focus, scrolling and the on-screen keyboard.
3. Record LKR 2000 against DEMO-1. Expect LKR 10000.50 remaining and USD 325 separately. Set a next chase today. Inspect aging and the client summary.
4. Edit and copy a reminder. If testing a mail handler use only synthetic text, leave the recipient blank and discard without sending. Confirm history stays empty until explicitly logged. Inspect the generic calendar locally without syncing it.
5. Enable alerts if supported. Check for at most one generic alert across reloads and disable again. After the worker activates disconnect forwarding and reload offline. Verify records persist, then back up, delete one and restore the JSON.
6. Stop the server, remove forwarding and revoke test debugging access. Record OS, browser version and any failures. Keep screenshots synthetic.
