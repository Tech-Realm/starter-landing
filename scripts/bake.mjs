// Writes the copy from content.js into index.html so the page is complete without JavaScript
// (and the headline paints before any script runs). No dependencies: `node scripts/bake.mjs`.
// `node scripts/bake.mjs --check` exits 1 when index.html is out of date.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import content from "../content.js";
import { contentHash } from "../assets/logic.js";
import { renderHead, renderPage } from "../assets/render.js";

const file = fileURLToPath(new URL("../index.html", import.meta.url));

const between = (html, name, inner) => {
  const a = `<!--${name}:start-->`;
  const b = `<!--${name}:end-->`;
  const i = html.indexOf(a);
  const j = html.indexOf(b);
  if (i < 0 || j < i) throw new Error(`index.html is missing the ${a} ... ${b} markers`);
  return html.slice(0, i + a.length) + "\n" + inner + "\n" + html.slice(j);
};

export function bake(html, c = content) {
  let out = between(html, "head", renderHead(c));
  out = between(out, "page", renderPage(c));
  return out.replace(/data-content="[^"]*"/, `data-content="${contentHash(c)}"`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const before = readFileSync(file, "utf8");
  const after = bake(before);
  if (process.argv.includes("--check")) {
    if (before !== after) {
      console.error("index.html is out of date with content.js. Run: npm run bake");
      process.exit(1);
    }
    console.log("index.html matches content.js");
  } else {
    writeFileSync(file, after);
    console.log(before === after ? "index.html already up to date" : "index.html baked from content.js");
  }
}
