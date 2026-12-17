import Papa from "papaparse";
export const currencies = [
  "LKR",
  "USD",
  "EUR",
  "GBP",
  "AUD",
  "CAD",
  "INR",
  "NZD",
  "SGD",
  "CHF",
  "AED",
];
export const defaults = {
  currency: "LKR",
  terms: "30",
  cadence: "7",
  business: "",
  signature: "",
};
export const today = () => {
  let d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};
export const shift = (d, n) =>
  new Date(Date.parse(d) + 86400000 * n).toISOString().slice(0, 10);
export const days = (a, b) => (Date.parse(a) - Date.parse(b)) / 86400000;
export const cents = (s) => Math.round(Number(s) * 100);
export const balance = (x) => cents(x.amount) - cents(x.paid);
export const active = (x) => x.state === "Sent" && balance(x) > 0;
export const bands = ["Current", "1–30", "31–60", "61–90", "91+"];
export const band = (n) => bands[+(n > 0) + +(n > 30) + +(n > 60) + +(n > 90)];
export const status = (x, d) =>
  x.state !== "Sent"
    ? x.state
    : !balance(x)
      ? "Paid"
      : x.due < d
        ? "Overdue"
        : cents(x.paid)
          ? "Partial"
          : "Sent";
export const money = (n, c) =>
  c +
  " " +
  (n / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export function summary(rows, d) {
  const groups = {},
    end = shift(d, (7 - new Date(d).getUTCDay()) % 7);
  for (const x of rows)
    if (active(x)) {
      const g = (groups[x.currency] ??= {
        total: 0,
        late: 0,
        count: 0,
        week: 0,
        soon: 0,
        buckets: [0, 0, 0, 0, 0],
      });
      const n = balance(x);
      g.total += n;
      if (x.due < d) {
        g.late += n;
        g.count++;
      } else if (x.due <= end) {
        g.week += n;
        g.soon++;
      }
      g.buckets[bands.indexOf(band(days(d, x.due)))] += n;
    }
  return groups;
}
const check = (ok, msg) => {
  if (!ok) throw Error(msg);
};
const date = (d) =>
  typeof d === "string" &&
  /^(19|20|21)\d\d-\d\d-\d\d$/.test(d) &&
  shift(d, 0) === d;
const plain = (s, max = 120) =>
  typeof s === "string" &&
  s.length <= max &&
  !/[\x00-\x08\x0b\x0c\x0e-\x1f\u202a-\u202e\u2066-\u2069]/.test(s);
const price = (s) => typeof s === "string" && /^\d{1,9}(\.\d{1,2})?$/.test(s);
export const keys = [
  "number",
  "client",
  "amount",
  "currency",
  "issue",
  "due",
  "state",
  "paid",
  "settled",
  "next",
  "notes",
  "log",
];
export function validate(data) {
  const { settings: s, rows } = data;
  const exact = (obj, fields) =>
    Object.keys(obj).length === fields.length &&
    fields.every((k) => Object.hasOwn(obj, k));
  check(
    exact(data, ["settings", "version", "rows"]) &&
      exact(s, Object.keys(defaults)),
    "Unexpected backup fields",
  );
  check(
    data.version === 1 &&
      Array.isArray(rows) &&
      rows.length <= 5000 &&
      currencies.includes(s.currency) &&
      ["7", "14", "30"].includes(s.terms) &&
      /^[1-9]\d?$/.test(s.cadence) &&
      typeof s.cadence === "string" &&
      plain(s.business) &&
      plain(s.signature),
    "Invalid backup or settings (maximum 5,000 invoices)",
  );
  let seen = new Set();
  rows.forEach((x, i) => {
    const error = "Check invoice " + (i + 1) + " — ";
    check(
      exact(x, keys) &&
        plain(x.client) &&
        x.client.trim() &&
        plain(x.number, 50) &&
        x.number.trim() &&
        !/[\r\n]/.test(x.number + x.client) &&
        !seen.has(x.number.trim().toLowerCase()),
      error + "client and unique number required",
    );
    seen.add(x.number.trim().toLowerCase());
    check(
      price(x.amount) &&
        price(x.paid) &&
        cents(x.amount) > 0 &&
        balance(x) >= 0 &&
        currencies.includes(x.currency) &&
        ["Draft", "Sent", "Written off"].includes(x.state) &&
        !(x.state === "Draft" && cents(x.paid)) &&
        (balance(x) > 0 || x.state === "Sent"),
      error + "invalid amounts, currency or state",
    );
    check(
      date(x.issue) &&
        date(x.due) &&
        x.issue <= x.due &&
        (!x.next ? x.next === "" : date(x.next)) &&
        (balance(x)
          ? x.settled === ""
          : date(x.settled) && x.settled >= x.issue && x.settled <= today()),
      error + "check dates including final payment",
    );
    check(
      plain(x.notes, 4000) &&
        Array.isArray(x.log) &&
        x.log.every(
          (l) =>
            exact(l, ["date", "template", "channel", "note"]) &&
            date(l.date) &&
            plain(l.channel) &&
            plain(l.template) &&
            plain(l.note, 2000),
        ),
      error + "invalid notes or history",
    );
  });
  check(JSON.stringify(data).length <= 4000000, "Ledger too large");
  return data;
}
const unsafe = /^(?:['\t\r\n]|[\s\uFEFF]*[=+\-@＝＋－＠])/;
export function csv(rows) {
  return Papa.unparse(
    [
      keys,
      ...rows.map((x) =>
        keys.map((k) => {
          let v = k === "log" ? JSON.stringify(x.log) : x[k];
          return unsafe.test(v) ? "'" + v : v;
        }),
      ),
    ],
    { quotes: true },
  );
}
export function parse(text) {
  let {
    errors,
    data: [header, ...rows],
  } = Papa.parse(text, { delimiter: ",", skipEmptyLines: true });
  check(
    !errors.length &&
      header &&
      new Set(header).size === header.length &&
      header.every((k) => keys.includes(k)) &&
      keys.slice(0, 6).every((k) => header.includes(k)),
    "Check CSV headers and quoting",
  );
  return rows.map((row) => {
    check(row.length === header.length, "Inconsistent column count");
    let x = {
      state: "Sent",
      paid: "0",
      settled: "",
      next: "",
      notes: "",
      log: "[]",
    };
    header.forEach((k, i) => {
      const v = row[i];
      x[k] = v.startsWith("'") && unsafe.test(v.slice(1)) ? v.slice(1) : v;
    });
    x.log = JSON.parse(x.log);
    return x;
  });
}
export const stages = [
  "Early reminder",
  "Due today",
  "Follow-up",
  "Firm · 7 days",
  "Formal · 14 days",
  "Formal · 30 days",
];
export const stage = (n) =>
  stages[n < 0 ? 0 : n === 0 ? 1 : n < 7 ? 2 : n < 14 ? 3 : n < 30 ? 4 : 5];
export function draft(x, d, s, t, tone) {
  const n = days(d, x.due),
    v = (i) => i?.trim() || "[please complete]";
  const intro = [
    "A quick reminder ahead of the due date.",
    "Payment falls due today.",
    "I’m following up on an outstanding balance.",
    "Please confirm a payment date promptly.",
    "This is a formal request for settlement of the outstanding amount.",
    "Please provide a written update on settlement of this overdue invoice.",
  ][stages.indexOf(t)];
  return [
    tone === "Warm" ? "Hello " : "Dear ",
    v(x.client),
    ",\n\n",
    intro,
    "\nInvoice ",
    v(x.number),
    " · ",
    money(balance(x), x.currency),
    " outstanding\nDue ",
    v(x.due),
    n > 0 ? " (" + n + " days overdue)" : "",
    "\nPayment details: [insert instructions]\n\n",
    tone === "Warm"
      ? "Could you let me know when to expect payment? Thank you."
      : tone === "Direct"
        ? "Please confirm when payment will be made."
        : "Kindly advise the expected settlement date.",
    "\n\n",
    s.signature || "Regards,",
    "\n",
    v(s.business),
  ].join("");
}
export function calendar(rows) {
  let out = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//InvoiceChase//Calendar//EN",
  ];
  let stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  for (let x of rows.filter(active))
    for (let k of ["due", "next"])
      if (x[k])
        out.push(
          "BEGIN:VEVENT",
          "UID:" + crypto.randomUUID() + "@invoicechase.local",
          "DTSTAMP:" + stamp,
          "DTSTART;VALUE=DATE:" + x[k].replaceAll("-", ""),
          "SUMMARY:" + (k === "due" ? "Invoice due" : "Review follow-up"),
          "END:VEVENT",
        );
  return [...out, "END:VCALENDAR", ""].join("\r\n");
}
export const shouldNotify = (rows, d, last) =>
  last !== d &&
  rows.some((x) => active(x) && (x.due <= d || (x.next && x.next <= d)));
