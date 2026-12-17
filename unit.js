import test from "node:test";
import assert from "node:assert/strict";
import ICAL from "ical.js";
import * as m from "./src/model.js";
const d = "2026-03-04";
const x = {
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
const backup = { version: 1, rows: [x], settings: m.defaults };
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
