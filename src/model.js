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
  payment: "",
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
const amountFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export const money = (n, c) => c + " " + amountFormat.format(n / 100);
export function summary(rows, d) {
  const dayStart = Date.parse(d);
  const groups = {},
    end = shift(d, (7 - new Date(d).getUTCDay()) % 7);
  for (const x of rows)
    if (x.state === "Sent") {
      const n = balance(x);
      if (n <= 0) continue;
      const g = (groups[x.currency] ??= {
        total: 0,
        late: 0,
        count: 0,
        week: 0,
        soon: 0,
        buckets: [0, 0, 0, 0, 0],
      });
      g.total += n;
      if (x.due < d) {
        g.late += n;
        g.count++;
      } else if (x.due <= end) {
        g.week += n;
        g.soon++;
      }
      g.buckets[
        bands.indexOf(band((dayStart - Date.parse(x.due)) / 86400000))
      ] += n;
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
  "email",
  "phone",
  "payment",
];
export function validate(data) {
  if (data.version === 1 && Array.isArray(data.rows)) {
    data = {
      ...data,
      version: 2,
      settings: { payment: "", ...data.settings },
      rows: data.rows.map((x) => ({ email: "", phone: "", payment: "", ...x })),
    };
  }
  const { settings: s, rows } = data;
  check(
    validPayment(s.payment),
    "Business payment link must use HTTPS without credentials",
  );
  const exact = (obj, fields) =>
    Object.keys(obj).length === fields.length &&
    fields.every((k) => Object.hasOwn(obj, k));
  check(
    exact(data, ["settings", "version", "rows"]) &&
      exact(s, Object.keys(defaults)),
    "Unexpected backup fields",
  );
  check(
    data.version === 2 &&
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
      x.email === "" || validEmail(x.email),
      error + "use one valid email address",
    );
    check(
      x.phone === "" || validPhone(x.phone),
      error + "use + and 8–15 digits including country code",
    );
    check(
      validPayment(x.payment),
      error + "payment link must use HTTPS without credentials",
    );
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
  check(JSON.stringify(data).length <= 4250000, "Ledger too large");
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
      email: "",
      phone: "",
      payment: "",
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
export function draft(x, d, s, t, tone, placeholders = true) {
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
    x.payment || s.payment || placeholders
      ? "\nPayment details: " +
        (x.payment || s.payment || "[insert instructions]")
      : "",
    "\n\n",
    tone === "Warm"
      ? "Could you let me know when to expect payment? Thank you."
      : tone === "Direct"
        ? "Please confirm when payment will be made."
        : "Kindly advise the expected settlement date.",
    s.signature || s.business.trim() || placeholders
      ? "\n\n" + (s.signature || "Regards,")
      : "",
    s.business.trim() || placeholders ? "\n" + v(s.business) : "",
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

function validPayment(v) {
  if (v === "") return true;
  if (
    !plain(v, 2048) ||
    !/^https:\/\/[^/?#]+/i.test(v) ||
    /[\s\\<>"\u0000-\u001f]/.test(v) ||
    v.split("/")[2].includes("@")
  )
    return false;
  try {
    const u = new URL(v);
    return (
      u.protocol === "https:" &&
      Boolean(u.hostname) &&
      !u.username &&
      !u.password
    );
  } catch {
    return false;
  }
}
function validEmail(v) {
  return (
    plain(v, 254) &&
    !/[\r\n]/.test(v) &&
    v.split("@")[0].length <= 64 &&
    /^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(
      v,
    )
  );
}
const validPhone = (v) => typeof v === "string" && /^\+[1-9]\d{7,14}$/.test(v);
export function handoff(kind, x, body) {
  const subject = "Invoice " + x.number;
  check(
    plain(x.number, 50) && !/[\r\n]/.test(subject) && body.trim(),
    "Review invoice number and message",
  );
  if (kind === "whatsapp") {
    check(validPhone(x.phone), "Check international phone number");
    const u = new URL("https://wa.me/" + x.phone.slice(1));
    u.searchParams.set("text", body);
    return u.href;
  }
  check(validEmail(x.email), "Check recipient email");
  if (kind === "mail")
    return (
      "mailto:" +
      x.email.replaceAll("+", "%2B") +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body.replace(/\r?\n/g, "\r\n"))
    );
  check(kind === "gmail", "Unknown destination");
  const u = new URL("https://mail.google.com/mail/");
  u.search = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: x.email,
    su: subject,
    body,
  });
  return u.href;
}
export function accounting(rows, d) {
  const safe = (v) => (unsafe.test(v) ? "'" + v : v);
  const decimal = (n) => (n / 100).toFixed(2);
  return Papa.unparse(
    [
      [
        "Invoice number",
        "Client",
        "Issue date",
        "Due date",
        "Currency",
        "Invoice total",
        "Paid",
        "Open balance",
        "Written off",
        "Status",
        "Settlement date",
        "As of",
      ],
      ...rows.map((x) => [
        safe(x.number),
        safe(x.client),
        x.issue,
        x.due,
        x.currency,
        decimal(cents(x.amount)),
        decimal(cents(x.paid)),
        decimal(active(x) ? balance(x) : 0),
        decimal(x.state === "Written off" ? balance(x) : 0),
        status(x, d),
        x.settled,
        d,
      ]),
    ],
    { quotes: true },
  );
}
