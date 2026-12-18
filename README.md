# InvoiceChase

A private receivables ledger for freelancers and small studios. See what is late, write a reminder in your own voice and keep a record of the conversation. Everything runs in the browser.

<img src="dark/after/register-1440.png" width="73%" alt="Dark desktop register with LKR and USD balances, invoice aging and an overdue reminder queue"> <img src="dark/after/register-390.png" width="24%" alt="390 px mobile view with currency totals, Add invoice and a draft action for fictional Cedar &amp; Finch">

[Candidate Windows preview](dark/InvoiceChase-Windows.zip) · [Validation and comparisons](dark/README.md) · [MIT licence](LICENSE)

[Empty ledger](dark/after/empty-1440.png) · [Add invoice](dark/after/add-360.png) · [Tablet view](dark/after/register-768.png)

## Try the ledger

Extract the ZIP and open **index.html** in current Edge or Chrome. No installation is required. Use synthetic records for preview testing. Browser policies can restrict local files. Read [START.txt](pilot/START.txt) before relying on persistence.

1. Choose **Add invoice**. Enter a client, invoice number and amount. Check the suggested due date and add an email if you want email drafts. Currency, status and issue date appear below the five fields. Open **Currency, dates, payments & more** to change them, add a phone or record an older invoice.
2. Save and select an open invoice. Choose the tone, review the recipient and edit the message. Choose a draft method or copy the text. The app never sends a message.
3. After making contact, expand **Invoice details & follow-up** to record it. Use **Details** on the invoice list to edit payments or see history. Enter cumulative receipts in **Total paid so far** and check the final settlement date.

The desktop navigation contains **Clients**, **Import & export** and **Settings**. On phones, open **Menu** for these controls. Settings controls default currency, net terms, cadence, business name and sign-off. Clients groups exact client names. **Search & filter** narrows the list without changing the dashboard totals. **Aging & due this week** shows balances by age. Select a band to filter by currency and age.

The aging bar counts unpaid sent invoices, including partial payments. The current group includes invoices due today. On wide desktops, **Also overdue** opens drafts for up to four other overdue invoices, oldest due date first. Filtering the register leaves this queue unchanged.

The next reminder uses the earliest scheduled follow-up among unpaid sent invoices, using the due date for invoices without a schedule. Suggested templates change before the deadline, on the day, then at 1, 7, 14 and 30 days late. Formal drafts are not legal advice. No payment outcome is guaranteed.

## Review a reminder

<img src="docs/letter.png" width="680" alt="Fable Print reminder with tone, recipient review, editable message and Email, Gmail, WhatsApp and Copy text controls">

Enter optional contact details on each invoice. Email accepts a single address with a simple ASCII mailbox. Use an international phone number with a leading plus and 8–15 digits, without spaces. These checks cover syntax only. Verify the intended recipient each time. Email enables mailto and Gmail drafts. Phone enables WhatsApp.

Paste a trusted HTTPS payment URL in **Settings** or on an invoice. The invoice value takes precedence. Blank invoice links inherit the business default. The draft shows the source and full text for review. Remove the link from the editable draft when unnecessary. Changing tone or template rebuilds the draft. If you edited the wording, you can cancel to keep it. InvoiceChase never fetches the link, generates a payment URL or processes money.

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

Optional columns are state (Sent by default, Draft or Written off), paid, settled, next, notes, log (JSON array), email, phone and payment (HTTPS URL). Use the exported header as a template. Fully paid rows require a settlement date. Limits include 5,000 invoices, 4.25 million serialized characters and 16 MB per import. CSV quotes cells and adds an apostrophe before risky prefixes. Spreadsheet programs can reinterpret data. Import cells as text and use **JSON** for faithful backups including settings and history.

**Export CSV** is the full invoice interchange file, including contacts, links, notes and history. **Accounting CSV** is a separate UTF-8, comma-delimited report, one row per invoice. It includes invoice number, client, issue and due dates, currency, invoice total, paid, open balance, written-off amount, status, settlement date and report date. Amounts use two decimal places without grouping. Open balance is zero for drafts, paid and written-off records. Filter by status and currency before totaling. This report omits contacts, links, notes and chase history. It is not a restore file. Import compatibility with accounting software has not been verified.

Version 1 JSON backups and local ledgers load with blank contact and link fields. New saves and JSON backups use version 2. Keep the original backup for earlier builds.

## Privacy and continuity

IndexedDB belongs to this browser profile and origin. Alert preferences and the last alert day use local storage. Profile deletion, storage eviction, private browsing or moving a local file may lose access. Keep unencrypted backups private. Use a trusted, isolated origin and avoid shared profiles. URL paths alone do not isolate browser data.

No accounts, remote assets, analytics, email service or payment processing. Clipboard history may sync. Choosing mailto passes the recipient, subject and edited body to the configured handler. Gmail receives the same content when selected. WhatsApp receives the phone number and edited text when selected. These external handoffs can expose content in URL history, synchronized drafts or provider logs before sending. No service is contacted by default. Opening cannot be confirmed. Use **Copy text** if no draft appears. Confirm recipients and send separately. Only explicit chase logging changes history. Calendar files contain generic all-day due and next-chase events. Dates may sync and reimporting may duplicate events. Opt-in alerts are generic and best effort while open, at most one daily. Device permissions stay outside backups.

## Build and verify

Use Node 24, npm and Chromium. Set CHROME to the executable if it differs from /usr/bin/chromium.

```sh
npm ci
npm run build
npm test
```

The static output in **dist/** uses relative paths, hash-based CSP and a build-specific service worker. It is ready for an HTTPS static host at **/InvoiceChase/** with its trailing slash, without a backend. Keep the files together and serve sw.js as JavaScript. No hosting or deployment is configured. Offline reload requires a successful first load and worker activation. Close older tabs to pick up an updated worker.

See the [design system](DESIGN.md) for layout and accessibility decisions. The build includes the Papa Parse MIT notice.

MIT © 2026 Mahith Sheshan.
