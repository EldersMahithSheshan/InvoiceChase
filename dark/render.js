import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { shift } from "../src/model.js";
const phase = process.argv[2] || "after";
assert.ok(["before", "after"].includes(phase));
const server = createServer((req, res) => {
  const file = req.url === "/InvoiceChase/sw.js" ? "sw.js" : "index.html";
  res.setHeader(
    "Content-Type",
    file === "sw.js" ? "text/javascript" : "text/html",
  );
  res.end(readFileSync((process.env.BUILD_DIR || "dist") + "/" + file));
}).listen(0, "127.0.0.1");
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
try {
  const url = "http://127.0.0.1:" + server.address().port + "/InvoiceChase/";
  const p = await b.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(4000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route("**/*", (r) => {
    if (!r.request().url().startsWith(url)) {
      errors.push("nonlocal");
      return r.abort();
    }
    return r.continue();
  });
  await p.addInitScript(() => {
    window.open = () => {
      throw Error("Unexpected handoff");
    };
  });
  await p.clock.setFixedTime(new Date("2026-12-18T12:00:00Z"));
  await p.goto(url);
  await p.waitForSelector(".empty");
  await p.evaluate(readFileSync("node_modules/axe-core/axe.min.js", "utf8"));
  async function capture(state) {
    for (const width of [360, 390, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: width < 500 ? 800 : 960 });
      await p.mouse.move(0, 0);
      if (state === "payment")
        await p.locator("[name=paid]").scrollIntoViewIfNeeded();
      await p.evaluate(() => scrollTo(0, 0));
      assert.ok(
        await p.evaluate(() =>
          [
            document.documentElement,
            ...document.querySelectorAll("dialog[open]"),
          ].every((e) => e.scrollWidth <= e.clientWidth),
        ),
      );
      const issues = await p.evaluate(async () =>
        (await axe.run()).violations.map((v) => [v.id, v.nodes[0].target]),
      );
      if (issues.length) console.log(state, width, issues);
      if (phase === "after") assert.deepEqual(issues, []);
      if (!process.env.VERIFY_ONLY)
        await p.screenshot({
          path: "dark/" + phase + "/" + state + "-" + width + ".png",
          fullPage: !(await p.locator("dialog[open]").count()),
        });
    }
  }
  await capture("empty");
  const click = (k) => p.locator('[data-key="' + k + '"]:visible').click();
  const d = "2026-12-18",
    long = "Northwind Illustration and Independent Publishing Cooperative";
  const rows = [
    "number,client,amount,currency,issue,due,state,paid",
    ...[
      [long, "999999999.99", "LKR", -35, "0"],
      ["Orbit Ceramics", "5000", "USD", -3, "1200.01"],
      ["Fable Print", "900", "LKR", 0, "0"],
      ["Hill & Lake", "1200", "USD", 9, "0"],
    ].map(([client, a, c, n, v], i) =>
      [
        "A-" + (101 + i),
        client,
        a,
        c,
        shift(d, -45),
        shift(d, n),
        "Sent",
        v,
      ].join(","),
    ),
  ];
  async function file(name, text) {
    await click("files");
    await p.setInputFiles("input[type=file]", {
      name,
      mimeType: "text/plain",
      buffer: Buffer.from(text),
    });
  }
  await click("add");
  await capture("add");
  await p.keyboard.press("Escape");
  await file(
    "studio.csv",
    [
      rows[0],
      ...[
        [1041, "Cedar & Finch", 148000, "LKR", -42],
        [1043, "Northline Studio", 1250, "USD", -34],
        [1047, "Orbit Ceramics", 62500, "LKR", -14],
        [1050, "Kite Press", 480, "USD", -6],
        [1052, "Fern House", 36000, "LKR", -2],
        [1054, "Waveform Audio", 900, "USD", 0],
        [1056, "Palm Works", 125000, "LKR", 3],
        [1059, "Lake & Loom", 84500, "LKR", 10],
      ].map(([id, client, a, c, n]) =>
        ["INV-" + id, client, a, c, shift(d, -50), shift(d, n), "Sent", 0].join(
          ",",
        ),
      ),
    ].join("\n"),
  );
  await p.click("dialog .primary");
  await p.waitForSelector(".row");
  await capture("register");
  if (phase === "after") {
    assert.equal(await p.locator("#queue button").count(), 4);
    assert.match(
      await p.innerText("#distribution"),
      /31\+.*2.*1–30.*3.*Current.*3/s,
    );
    await p.locator("#queue button").first().press("Enter");
    assert.match(await p.innerText(".address"), /Northline Studio/);
    await p.keyboard.press("Escape");
  }
  await p.locator("#next button").press("Enter");
  await capture("reminder");
  await p.keyboard.press("Escape");
  await click("view0");
  await click("edit0");
  await p.fill("[name=paid]", "25000");
  await p.locator("[name=paid]").focus();
  await capture("payment");
  await p.click("dialog .primary");
  await p.waitForSelector("dialog", { state: "hidden" });
  assert.match(await p.innerText("#next"), /123,000.00/);
  await click("add");
  for (const [k, v] of Object.entries({
    client: "Sample",
    number: "INV-1041",
    amount: "10",
  }))
    await p.fill("dialog [name=" + k + "]", v);
  await p.click("dialog .primary");
  await p.waitForSelector("#error:not(:empty)");
  assert.equal(await p.evaluate(() => document.activeElement.name), "number");
  await capture("error");
  await click("close");
  await file("large.csv", rows.join("\n"));
  await p.click("dialog .primary");
  await p.waitForSelector("dialog", { state: "hidden" });
  await capture("stress");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
  server.close();
}
