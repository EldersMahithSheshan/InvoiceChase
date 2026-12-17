import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { shift, today } from "./src/model.js";
const requests = [],
  errors = [];
const server = createServer((req, res) => {
  requests.push(req.url);
  const js = req.url === "/InvoiceChase/sw.js";
  if (
    !js &&
    !["/InvoiceChase/", "/InvoiceChase/index.html"].includes(req.url)
  ) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader("Content-Type", js ? "application/javascript" : "text/html");
  res.end(readFileSync(js ? "dist/sw.js" : "dist/index.html"));
}).listen(0, "127.0.0.1");
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
try {
  const context = await browser.newContext();
  const p = await context.newPage();
  const origin = "http://127.0.0.1:" + server.address().port;
  context.on("request", (r) => {
    if (!r.url().startsWith(origin + "/InvoiceChase/")) errors.push(r.url());
  });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  p.setDefaultTimeout(5000);
  await p.addInitScript(() => {
    window.alertLog = [];
    window.Notification = class {
      static permission = "granted";
      static async requestPermission() {
        return "granted";
      }
      constructor(title) {
        window.alertLog.push(title);
      }
    };
    ServiceWorkerRegistration.prototype.showNotification = async function (
      title,
    ) {
      window.alertLog.push(title);
    };
  });
  await p.goto(origin + "/InvoiceChase/");
  const click = (k) => p.locator('[data-key="' + k + '"]').click(),
    key = (k) => p.keyboard.press(k);
  const fill = (k, v) => p.locator('dialog [name="' + k + '"]').fill(v);
  const submit = async () => {
    await p.click("dialog .primary");
    await p.waitForSelector("dialog", { state: "hidden" });
  };
  await p.waitForSelector("#new button");
  for (let n = 0; n < 4; n++) await key("Tab");
  assert.equal(
    await p.evaluate(() => document.activeElement.dataset.key),
    "add",
  );
  await key("Enter");
  await key("Tab");
  await key("Tab");
  for (let v of ["<img src=x>", "X1"]) {
    await p.keyboard.type(v);
    await key("Tab");
  }
  await key("Tab");
  await p.keyboard.type("55");
  await key("Enter");
  await p.waitForSelector(".row");
  assert.equal(await p.locator("img").count(), 0);
  await click("view0");
  await click("edit0");
  await fill("paid", "10");
  await submit();
  await click("view0");
  await click("draft0");
  assert.match(await p.inputValue("textarea"), /45.00/);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await click("copy");
  await p.getByText("Copied", { exact: true }).waitFor();
  await key("Escape");
  await click("view0");
  assert.doesNotMatch(await p.innerText("dialog"), /Email/);
  await click("log0");
  await fill("note", "Awaiting reply");
  await submit();
  await click("view0");
  assert.match(await p.innerText("dialog"), /Awaiting reply/);
  await click("close");
  await click("files");
  const pending = p.waitForEvent("download");
  await click("json");
  let backup = readFileSync(await (await pending).path());
  const exportFile = async (type) => {
    let event = p.waitForEvent("download");
    await click(type);
    return readFileSync(await (await event).path());
  };
  let exported = await exportFile("csv");
  const calendar = (await exportFile("ics")).toString();
  assert.match(calendar, /SUMMARY:Review follow-up/);
  assert.doesNotMatch(calendar, /X1|Awaiting reply/);
  await click("close");
  async function remove() {
    await click("view0");
    await click("delete0");
    await submit();
  }
  await remove();
  async function upload(name, buffer) {
    await click("files");
    await p.setInputFiles("input[type=file]", {
      name,
      buffer,
      mimeType: "text/plain",
    });
    await p.waitForSelector(".review");
    await submit();
  }
  await upload("ledger.csv", exported);
  await click("view0");
  assert.match(await p.innerText("dialog"), /Awaiting reply/);
  await click("close");
  await remove();
  await upload("backup.json", backup);
  await remove();
  const d = today();
  const fixture = (start, n) =>
    Buffer.from(
      "number,client,amount,currency,issue,due,state,paid,settled,next\n" +
        Array.from({ length: n }, (_, j) => {
          let i = start + j,
            k = i % 6,
            amount = [180000, 96000, 45000, 28000, 125000, 64000][k];
          return [
            "IC-" + (2401 + i),
            [
              "Fable Print",
              "Orbit Ceramics",
              "Clover Audio",
              "Fold Studio",
              "Harbor Paper",
              "Lime Editions",
            ][k],
            amount,
            "LKR",
            shift(d, -65),
            shift(d, [-32, -8, 0, 2, 7, 15][k]),
            "Sent",
            k === 3 ? 10000 : k === 4 ? amount : 0,
            k === 4 ? d : "",
            k === 1 ? shift(d, 1) : "",
          ].join(",");
        }).join("\n"),
    );
  await upload("demo.csv", fixture(0, 6));
  await p.evaluate(readFileSync("node_modules/axe-core/axe.min.js", "utf8"));
  async function axe() {
    const issues = await p.evaluate(async () =>
      (await axe.run()).violations.map((x) => [x.id, x.impact]),
    );
    console.log("axe", issues);
    assert.ok(!issues.some((x) => x[1] === "critical"));
  }
  for (let width of [1280, 768, 360]) {
    await p.setViewportSize({ width, height: width === 360 ? 880 : 940 });
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p.mouse.move(1, 1);
    await p.evaluate(() => document.activeElement.blur());
    if (width !== 768 && process.env.SHOTS)
      await p.screenshot({
        path: "docs/" + (width === 360 ? "mobile" : "desktop") + ".png",
      });
    await axe();
    await click("view0");
    await click("draft0");
    await axe();
    await key("Escape");
  }
  assert.deepEqual(await p.evaluate(() => window.alertLog), []);
  await click("settings");
  await click("alerts");
  await fill("business", "Demo");
  await submit();
  assert.deepEqual(await p.evaluate(() => window.alertLog), [
    "Invoice review due",
  ]);
  await click("clients");
  await p.click("dialog summary");
  await p
    .getByText(/Average days late/)
    .first()
    .waitFor();
  await click("close");
  await p.setViewportSize({ width: 1280, height: 940 });
  await upload("rest.csv", fixture(6, 494));
  await p.selectOption("#filters [name=status]", "Overdue");
  assert.equal(await p.innerText("#count"), "168 invoices");
  await p.selectOption("#filters [name=status]", "All statuses");
  await p.selectOption("#filters [name=sort]", "Newest issue");
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await p.reload();
  await p.waitForSelector(".row");
  assert.equal(await p.innerText("#count"), "500 invoices");
  assert.deepEqual(await p.evaluate(() => window.alertLog), []);
  const session = await context.newCDPSession(p);
  await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const times = await p.evaluate(() => {
    let samples = [],
      input = document.querySelector("[name=q]");
    for (let i = 0; i < 21; i++) {
      input.value = i % 2 ? "IC" : "";
      let start = performance.now();
      input.dispatchEvent(new Event("input", { bubbles: true }));
      document.body.offsetHeight;
      samples.push(performance.now() - start);
    }
    return samples.sort((a, b) => a - b);
  });
  console.log(
    "500 records 4x ms median/p95/max",
    times[10],
    times[19],
    times[20],
    browser.version(),
    requests,
    errors,
  );
  assert.ok(times[19] < 100);
  assert.deepEqual(errors, []);
  assert.ok(
    requests.every((u) =>
      [
        "/InvoiceChase/",
        "/InvoiceChase/index.html",
        "/InvoiceChase/sw.js",
      ].includes(u),
    ),
  );
} finally {
  await browser.close();
  server.close();
}
