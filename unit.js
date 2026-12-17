import test from "node:test";
import assert from "node:assert/strict";
import ICAL from "ical.js";
import * as m from "./src/model.js";
const d = "2026-03-04";
const x = {
  email: "",
  phone: "",
  payment: "",
  client: "Test $&",
  number: "A",
  issue: "2026-03-01",
  due: d,
  amount: "100.01",
  paid: "20.02",
  currency: "LKR",
  state: "Sent",
  settled: "",
  next: d,
  notes: '=1,"two"\nthree',
  log: [{ channel: "Phone", date: d, template: "Test", note: "yes" }],
};
const backup = { version: 2, rows: [x], settings: m.defaults };
test("calendar boundaries", () => {
  assert.deepEqual([-1, 0, 1, 30, 31, 60, 61, 90, 91].map(m.band), [
    "Current",
    "Current",
    "1–30",
    "1–30",
    "31–60",
    "31–60",
    "61–90",
    "61–90",
    "91+",
  ]);
  assert.equal(m.shift("2024-02-28", 1), "2024-02-29");
  assert.equal(m.days("2026-03-09", "2026-03-07"), 2);
  assert.equal(m.shift("2025-12-31", 1), "2026-01-01");
});
test("status, balance and weekly horizon", () => {
  let rows = [-1, 0, 4, 5].map((n) => ({ ...x, due: m.shift(d, n) }));
  let closed = [
    { ...x, paid: x.amount },
    { ...x, state: "Draft", paid: "0" },
    { ...x, state: "Written off" },
  ];
  assert.deepEqual(
    [...rows, ...closed, { ...x, paid: "0" }].map((r) => m.status(r, d)),
    [
      "Overdue",
      "Partial",
      "Partial",
      "Partial",
      "Paid",
      "Draft",
      "Written off",
      "Sent",
    ],
  );
  let g = m.summary([...rows, ...closed, { ...x, currency: "USD" }], d);
  assert.deepEqual(g.LKR, {
    total: 31996,
    late: 7999,
    count: 1,
    week: 15998,
    soon: 2,
    buckets: [23997, 7999, 0, 0, 0],
  });
  assert.equal(g.USD.total, 7999);
  assert.equal(m.summary(rows, "2026-03-08").LKR.soon, 1);
});
test("CSV and JSON preserve canonical data", () => {
  for (let notes of [
    x.notes,
    " -9",
    "@abc",
    "'=test",
    "\t+1",
    "+1",
    "<script>",
  ]) {
    let rows = [{ ...x, notes }];
    assert.deepEqual(m.parse(m.csv(rows)), rows);
  }
  assert.match(m.csv([x]), /"'=/);
  assert.deepEqual(m.validate(JSON.parse(JSON.stringify(backup))), backup);
  for (let bad of [
    { paid: "101" },
    { amount: "NaN" },
    { due: "2026-02-29" },
    { currency: "X" },
    { amount: "0.001" },
    { number: "" },
  ])
    assert.throws(() => m.validate({ ...backup, rows: [{ ...x, ...bad }] }));
  assert.throws(() => m.validate({ ...backup, rows: [x, x] }));
  assert.throws(() => m.parse("number,client\na,b"));
});
test("templates, missing fields and tone", () => {
  assert.deepEqual([-1, 0, 1, 7, 14, 30].map(m.stage), m.stages);
  for (let t of m.stages) {
    let body = m.draft(x, "2026-03-11", m.defaults, t, "Warm");
    for (let v of [
      "Test $&",
      "Invoice A",
      "LKR 79.99",
      d,
      "7 days overdue",
      "[insert instructions]",
      "[please complete]",
    ])
      assert.ok(body.includes(v));
    assert.notEqual(body, m.draft(x, d, m.defaults, t, "Direct"));
  }
});
test("generic ICS parses and alerts deduplicate", () => {
  let file = m.calendar([x]);
  assert.equal(
    new ICAL.Component(ICAL.parse(file)).getAllSubcomponents("vevent").length,
    2,
  );
  assert.ok(!file.includes(x.client));
  assert.ok(m.shouldNotify([x], d, ""));
  assert.ok(!m.shouldNotify([x], d, d));
  assert.ok(!m.shouldNotify([{ ...x, paid: x.amount }], d, ""));
  assert.ok(m.shouldNotify([{ ...x, due: "2026-03-10" }], d, ""));
});
const contact = {
  ...x,
  email: "books+test@example.invalid",
  phone: "+12025550123",
  payment: "https://pay.example.invalid/item?a=1&b=2",
};
test("v1 upgrade, settings fallback, invoice override and v2 exports", () => {
  let { email, phone, payment, ...legacy } = x;
  let { payment: unused, ...settings } = m.defaults;
  const old = { version: 1, settings, rows: [legacy] };
  assert.deepEqual(m.validate(old), backup);
  assert.equal(old.version, 1);
  const current = {
    version: 2,
    settings: { ...settings, payment: "https://example.invalid/pay" },
    rows: [contact],
  };
  assert.deepEqual(m.validate(JSON.parse(JSON.stringify(current))), current);
  assert.deepEqual(m.parse(m.csv(current.rows)), current.rows);
  assert.ok(
    m
      .draft(x, d, current.settings, m.stage(0), "Warm")
      .includes(current.settings.payment),
  );
  assert.ok(
    m
      .draft(contact, d, current.settings, m.stage(0), "Warm")
      .includes(contact.payment),
  );
  for (let privateValue of [contact.email, contact.phone, contact.payment]) {
    assert.ok(!m.calendar([contact]).includes(privateValue));
    assert.ok(!m.accounting([contact], d).includes(privateValue));
  }
});
test("unsafe destinations and header injection", () => {
  for (let payment of [
    "javascript:alert(1)",
    "data:text/html,X",
    "//example.invalid",
    "http://example.invalid",
    "https://user@example.invalid",
    "https://",
    "https://ex ample.invalid",
  ]) {
    assert.throws(() =>
      m.validate({ ...backup, rows: [{ ...contact, payment }] }),
    );
    assert.throws(() =>
      m.validate({ ...backup, settings: { ...m.defaults, payment } }),
    );
  }
  for (let phone of [
    "012345678",
    "+012345678",
    "+12345",
    "+1234567890123456",
    "+12025550123?text=x",
    "123@foo.invalid",
  ]) {
    assert.throws(() => m.handoff("whatsapp", { ...contact, phone }, "x"));
    assert.throws(() =>
      m.validate({ ...backup, rows: [{ ...contact, phone }] }),
    );
  }
  for (let email of [
    "x@",
    "a@b.invalid?bcc=test",
    "x@a.invalid,b@c.invalid",
    "x%0D@example.invalid",
    "x@a.invalid\r\nBcc:test",
  ]) {
    assert.throws(() => m.handoff("mail", { ...contact, email }, "x"));
    assert.throws(() =>
      m.validate({ ...backup, rows: [{ ...contact, email }] }),
    );
  }
  assert.throws(() =>
    m.handoff("mail", { ...contact, number: "X\ncc:bad" }, "draft"),
  );
});
test("finite handoff destinations preserve edited Unicode as one parameter", () => {
  const body = "Hello &bcc=other #? 50% + £\n" + contact.payment;
  for (let k of ["mail", "gmail", "whatsapp"]) {
    let u = new URL(m.handoff(k, contact, body));
    assert.equal(
      u.searchParams
        .get(k === "whatsapp" ? "text" : "body")
        .replaceAll("\r", ""),
      body,
    );
    assert.equal(u.searchParams.has("bcc"), false);
    if (k === "mail")
      assert.equal(decodeURIComponent(u.pathname), contact.email);
    if (k === "gmail") assert.equal(u.searchParams.get("to"), contact.email);
    if (k === "whatsapp") assert.equal(u.pathname, "/12025550123");
  }
});
test("accounting balances and text protection", () => {
  const out = m.accounting(
    [
      { ...contact, number: "=2+3", client: "  @abc" },
      { ...contact, state: "Written off" },
    ],
    d,
  );
  assert.match(out, /"'=2\+3","'  @abc"/);
  assert.match(out, /"100.01","20.02","79.99","0.00"/);
  assert.match(out, /"20.02","0.00","79.99"/);
  assert.doesNotMatch(out, /yes|three/);
});
