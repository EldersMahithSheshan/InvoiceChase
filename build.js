import { build } from "esbuild";
import { createHash } from "node:crypto";
import { readFileSync, mkdirSync, writeFileSync, copyFileSync } from "node:fs";
const hash = (x) => createHash("sha256").update(x).digest("base64");
const read = (x) => readFileSync("src/" + x, "utf8").replaceAll("\r\n", "\n");
const js = (
  await build({
    entryPoints: ["src/app.js"],
    bundle: true,
    write: false,
    minify: true,
  })
).outputFiles[0].text;
const css = read("style.css");
const html = read("index.html")
  .replace("STYLE", hash(css))
  .replace("SCRIPT", hash(js))
  .replace("CSS", () => css)
  .replace("JS", () => js);
mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", html);
writeFileSync("dist/sw.js", read("sw.js").replace("BUILD", hash(html)));
copyFileSync("LICENSE", "dist/LICENSE");
copyFileSync("node_modules/papaparse/LICENSE", "dist/PapaParse-LICENSE.txt");
