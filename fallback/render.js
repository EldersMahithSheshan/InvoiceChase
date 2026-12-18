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
  async function capture(state) {
    for (const width of [360,390,768,1024,1440]) {
      await p.setViewportSize({width,height:width<500?800:960});
      await p.mouse.move(0,0);
      await p.evaluate(()=>scrollTo(0,0));
      assert.ok(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll("dialog[open]")].every(e=>e.scrollWidth<=e.clientWidth)));
      await p.screenshot({path:"fallback/"+phase+"/"+state+"-"+width+".png",fullPage:true});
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
  await file("example.csv", rows.join("\n"));
  await p.click("dialog .primary");
  await p.waitForSelector(".row");
  await capture("register");
  if (phase === "after") {
    assert.equal(await p.innerText("#next .reference strong"), "Invoice A-101");
    assert.equal(await p.innerText("#next .reference span"), "Due 2026-11-13");
    assert.equal(await p.innerText("#next .remaining"), "LKR 999,999,999.99 remaining");
  }
  await p.locator("#next button").focus();
  await p.keyboard.press("Enter");
  await p.waitForSelector("dialog textarea");
  await capture("reminder");
  await p.keyboard.press("Escape");
  if (phase === "after") {
    await p.setViewportSize({width:360,height:800});
    await click("menu");
    await file("follow.csv", rows[0] + ",next\n" +
      "X".repeat(50) + ",Orbit Ceramics,200,USD,2026-10-01,2026-11-01,Sent,75.01,2026-11-12");
    await p.click("dialog .primary");
    await p.waitForSelector("dialog",{state:"hidden"});
    assert.equal(await p.innerText("#next .reference span"), "Follow-up 2026-11-12");
    assert.equal(await p.innerText("#next .remaining"), "USD 124.99 remaining");
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
  server.close();
}
