import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { today, shift } from "../src/model.js";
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
  await p.goto(url);
  const click = (k) => p.locator('[data-key="' + k + '"]:visible').click();
  const d = today(),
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
  await file("example.csv", rows.join("\n"));
  await p.click("dialog .primary");
  await p.waitForSelector(".row");
  await p.evaluate(readFileSync("node_modules/axe-core/axe.min.js", "utf8"));
  for (let width of [360, 390, 768, 1024, 1440, 720]) {
    await p.setViewportSize({ width, height: 1000 });
    await p.mouse.move(0, 0);
    await p.evaluate(() => {
      document.activeElement.blur();
      scrollTo(0, 0);
    });
    if (width !== 720 && process.env.SHOTS)
      await p.screenshot({
        path: "pilot/" + phase + "/" + width + ".png",
        fullPage: true,
      });
    const issues = await p.evaluate(async () => {
      const out = [];
      for (let e of document.querySelectorAll(
        "body,main,.entry,.row,.balance b,.totals strong,#next button,button,summary",
      )) {
        if (!e.checkVisibility()) continue;
        if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth)
          out.push("overflow " + e.className);
        if (
          e.matches("button,summary") &&
          (e.offsetHeight < 44 || e.offsetWidth < 44)
        )
          out.push("small");
        if (
          e.matches(".balance b,.totals strong") &&
          e.offsetHeight > parseFloat(getComputedStyle(e).lineHeight) * 1.5
        )
          out.push("split amount");
      }
      if (
        !matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.getAnimations().length
      )
        out.push("motion");
      return [...out, ...(await axe.run()).violations.map((x) => x.id)];
    });
    console.log(width, issues);
    if (phase === "after") assert.deepEqual(issues, []);
  }
  if (phase === "after") {
    const cdp = await p.context().newCDPSession(p);
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 720,
      height: 480,
      deviceScaleFactor: 2,
      mobile: false,
    });
    await click("draft0");
    assert.ok(
      await p.evaluate(
        () =>
          innerWidth === 720 &&
          devicePixelRatio === 2 &&
          document.documentElement.scrollWidth <= 720 &&
          document.querySelector("dialog").scrollWidth <=
            document.querySelector("dialog").clientWidth,
      ),
    );
    await p.fill("textarea", "Keep this edit");
    p.once("dialog", (dialog) => dialog.dismiss());
    await p.selectOption("[name=tone]", "Warm");
    assert.equal(await p.inputValue("textarea"), "Keep this edit");
    await p.keyboard.press("Escape");
    await cdp.send("Emulation.clearDeviceMetricsOverride");
    await click("add");
    await p.fill("dialog [name=client]", "Demo");
    await p.fill("dialog [name=number]", "A-101");
    await p.fill("dialog [name=amount]", "10");
    await p.click("dialog .primary");
    assert.equal(await p.evaluate(() => document.activeElement.name), "number");
    await click("close");
  }
  await p.setViewportSize({ width: 1440, height: 960 });
  assert.match(await p.innerText("#metrics"), /USD 4,999.99/);
  await click("filter");
  await p.fill("[name=q]", "orbit");
  assert.equal(await p.locator(".row").count(), 1);
  await click("view1");
  await click("edit1");
  await p.fill("[name=paid]", "5000");
  await p.click("dialog .primary");
  await p.waitForSelector("dialog", { state: "hidden" });
  assert.match(await p.innerText("#metrics"), /USD 1,200.00/);
  await p.reload();
  await p.waitForSelector(".row");
  assert.match(await p.innerText("#list"), /Paid/);
  await file("broken.json", '{"version":2}');
  await p.waitForSelector("#error:not(:empty)");
  if (phase === "after")
    assert.match(await p.innerText("#error"), /No invoices were changed/);
  await click("close");
  assert.equal(await p.locator(".row").count(), 4);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
  server.close();
}
