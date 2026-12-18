import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const dir = process.env.BUILD_DIR;
const app = readFileSync(dir + "/index.html");
const server = createServer((req, res) => {
  const sw = req.url === "/InvoiceChase/sw.js";
  res.setHeader("Content-Type", sw ? "application/javascript" : "text/html");
  res.end(sw ? readFileSync(dir + "/sw.js") : app);
}).listen(0, "127.0.0.1");
const b = await chromium.launch({ executablePath: "/usr/bin/chromium" });
try {
  const url = "http://127.0.0.1:" + server.address().port + "/InvoiceChase/";
  console.log(b.version(), url);
  const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
  p.setDefaultTimeout(4000);
  for (let i = 1; i <= 2; i++) {
    try {
      await p.goto(pathToFileURL(dir + "/index.html").href);
      console.log("file loaded");
      break;
    } catch (e) {
      console.log("file attempt", i, e.message.split("\n")[0]);
    }
  }
  const errors = [];
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route("**/*", (r) => {
    if (r.request().url().startsWith(url)) return r.continue();
    errors.push("external");
    return r.abort();
  });
  await p.addInitScript(() => {
    window.opens = 0;
    window.open = () => {
      window.opens++;
    };
  });
  await p.clock.setFixedTime(new Date("2026-12-18T12:00:00Z"));
  await p.goto(url);
  await p.waitForSelector(".empty");
  console.log(await p.title(), "empty");
  await p.click("[data-key=files]");
  await p.setInputFiles("input[type=file]", {
    name: "two.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "number,client,amount,currency,issue,due,state,paid,next\nA,Cedar & Finch,148000,LKR,2026-10-01,2026-11-06,Sent,0,2026-12-23\nB,Northline Studio,600,USD,2026-12-01,2026-12-14,Sent,100,2026-12-18",
    ),
  });
  await p.click("dialog .primary");
  await p.waitForSelector(".row");
  const check = async () => {
    const next = await p.innerText("#next"),
      queue = await p.innerText("#queue");
    console.log(next, queue);
    assert.match(
      next,
      /Invoice B.*Follow-up 2026-12-18.*USD 500.00 remaining/s,
    );
    assert.match(queue, /Cedar & Finch.*A · 42d late · LKR 148,000.00/s);
    assert.equal(await p.locator("#queue button").count(), 1);
  };
  await check();
  const logs = () =>
    p.evaluate(
      () =>
        new Promise((resolve) => {
          const r = indexedDB.open("InvoiceChase");
          r.onsuccess = () => {
            const db = r.result;
            const s = db.objectStoreNames[0];
            const q = db.transaction(s).objectStore(s).get("data");
            q.onsuccess = () => {
              resolve(q.result.data.rows.map((x) => x.log.length));
              db.close();
            };
          };
        }),
    );
  assert.deepEqual(await logs(), [0, 0]);
  for (const [w, selector, client] of [
    [1440, "#queue button", "Cedar & Finch"],
    [390, "#next button", "Northline Studio"],
  ]) {
    await p.setViewportSize({ width: w, height: w === 390 ? 844 : 960 });
    await p.evaluate(() => document.activeElement.blur());
    if (!process.env.VERIFY_ONLY)
      await p.screenshot({ path: "workflows/raw/" + w + ".png" });
    await p.locator(selector).press("Enter");
    assert.ok((await p.innerText(".address")).includes(client));
    await p.keyboard.press("Escape");
    console.log(w, client, "opened then dismissed");
  }
  await p.setViewportSize({ width: 1440, height: 960 });
  await p.reload();
  await p.waitForSelector(".row");
  await check();
  assert.deepEqual(await logs(), [0, 0]);
  assert.equal(await p.evaluate(() => window.opens), 0);
  assert.deepEqual(errors, []);
  console.log(
    "persisted, log counts 0/0, no console errors or nonlocal requests",
  );
} finally {
  await b.close();
  server.close();
}
