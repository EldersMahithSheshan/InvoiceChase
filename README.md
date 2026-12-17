# InvoiceChase

A private receivables ledger for freelancers and small studios. See what is late, write a reminder in your own voice and keep a record of the conversation. Everything runs in the browser.

<img src="docs/desktop.png" width="73%" alt="Desktop ledger with separate outstanding, overdue and weekly LKR totals above six synthetic invoices"> <img src="docs/mobile.png" width="24%" alt="Mobile receivables view with stacked totals, search, filters and the first overdue invoice">

[Windows preview](preview/InvoiceChase-Windows.zip) · [Validation and phone checklist](docs/validation.md) · [MIT licence](LICENSE)

## Try the ledger

Extract the ZIP and open **index.html** in current Edge or Chrome. No installation is required. Use synthetic records for preview testing. Browser policies can restrict local files. Read [START.txt](preview/START.txt) before relying on persistence.

1. Choose **Settings** for currency, net terms, cadence, business name and sign-off.
2. Add a sent invoice. Edit **Total paid so far** to record cumulative receipts. For full payment, check the settlement date before saving.
3. Open **Aging** for balances by age. Search by number or client, or select **Chase due** for scheduled work. The top figures always cover the entire ledger.
4. Open an unpaid sent invoice and choose **Compose reminder**. The suggested wording changes before the deadline, on the day, then at 1, 7, 14 and 30 days late. Review dates, replace placeholders and check the tone. Formal drafts are not legal advice. No payment outcome is guaranteed.
5. Copy or open a draft in your own mail application. Only **Log chase** records contact. Enter a response and adjust the next date as needed. **Clients** groups exact client names and lists receipts per invoice.

## Counting rules

- Each currency has its own integer-cent ledger. No exchange rates or combined totals. Balance sorting groups currencies first.
- Open balances exclude drafts, fully paid and written-off invoices. An overdue partial invoice appears under both applicable filters and counts once. Due today is current. This week runs from today through Sunday in local calendar days. Aging uses current, 1–30, 31–60, 61–90 and 91+.
- Average lateness uses fully settled invoices, with on-time or early payments counted as zero. The ledger stores cumulative payments and final settlement dates. It has no individual instalment journal.

## Move your data carefully

**Import & export** previews CSV additions or a complete JSON replacement. Expand a row to inspect its fields. Use UTF-8 comma-separated data, unique invoice numbers, decimal points and ISO dates. A minimal file looks like this.

```csv
number,client,amount,currency,issue,due
DEMO-1,Fable Print,12000.50,LKR,2026-01-05,2026-02-04
DEMO-2,Orbit Ceramics,325,USD,2026-01-05,2026-01-19
```

Optional columns are state (Sent by default, Draft or Written off), paid, settled, next, notes and log (JSON array). Use the exported header as a template. Fully paid rows require a settlement date. Limits include 5,000 invoices, 4 million serialized characters and 16 MB per import. CSV quotes cells and adds an apostrophe before risky prefixes. Spreadsheet programs can reinterpret data. Import cells as text and use **JSON** for faithful backups including settings and history.

## Privacy and continuity

IndexedDB belongs to this browser profile and origin. Alert preferences and the last alert day use local storage. Profile deletion, storage eviction, private browsing or moving a local file may lose access. Keep unencrypted backups private. Use a trusted, isolated origin and avoid shared profiles. URL paths alone do not isolate browser data.

No accounts, remote assets, analytics, email service or payment processing. Clipboard history may sync. Opening email hands the subject and text to the configured handler, which may sync drafts. Check recipients and send separately. Calendar files contain generic all-day due and next-chase events. Dates may sync and reimporting may duplicate events. Opt-in alerts are generic and best effort while open, at most one daily. Device permissions stay outside backups.

## Build and verify

Use Node 24, npm and Chromium. Set CHROME to the executable if it differs from /usr/bin/chromium.

```sh
npm ci
npm run build
npm test
```

The static output in **dist/** uses relative paths, hash-based CSP and a build-specific service worker. It is ready for an HTTPS static host at **/InvoiceChase/** with its trailing slash, without a backend. Keep the files together and serve sw.js as JavaScript. No hosting or deployment is configured. Offline reload requires a successful first load and worker activation. Close older tabs to pick up an updated worker.

The build bundles Papa Parse under its included MIT notice. Copyright © 2026 Mahith Sheshan.
