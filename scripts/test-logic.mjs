// Logic tests. No dependencies, no browser, no network: node scripts/test-logic.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import content from "../content.js";
import { billingNote, buildPayload, contentHash, emailProblem, formatAmount, priceFor } from "../assets/logic.js";
import { renderHead, renderPage, tearPath } from "../assets/render.js";
import { bake } from "./bake.mjs";

let passed = 0;
const test = (name, fn) => {
  try {
    fn();
    passed++;
  } catch (e) {
    console.error(`FAIL ${name}\n  ${e.message}`);
    process.exitCode = 1;
  }
};

// ---- content file ----
test("content has every section the layout reads", () => {
  for (const key of ["meta", "brand", "nav", "hero", "marquee", "sources", "formats", "process", "interlude", "numbers", "pricing", "faq", "cta", "footer"]) {
    assert.ok(content[key], `content.${key} is missing`);
  }
  assert.equal(content.pricing.plans.length, 3, "three plans");
  assert.ok(content.faq.items.length >= 3);
  assert.ok(content.hero.lines.every((l) => l.length <= 18), "hero lines must fit a phone (18 characters or fewer)");
  assert.ok(content.numbers.items.every((n) => /^\d+$/.test(n.value)), "numbers are digits only");
});
test("plan ids are unique and yearly is never dearer than twelve months", () => {
  const ids = content.pricing.plans.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const p of content.pricing.plans) assert.ok(p.yearly <= p.monthly * 12, p.id);
});
test("nav and footer links point at sections that exist", () => {
  const html = renderPage(content);
  for (const l of [...content.nav, ...content.footer.links, content.hero.primary, content.hero.secondary]) {
    if (l.href.startsWith("#")) assert.ok(html.includes(`id="${l.href.slice(1)}"`), `${l.href} has no target`);
  }
});

// ---- pricing toggle ----
const run = { id: "run", monthly: 18, yearly: 180 };
test("monthly price is the monthly price", () => {
  assert.deepEqual(priceFor(run, "monthly"), { perMonth: 18, total: 18, billed: "monthly", saving: 0 });
});
test("yearly price is shown per month with the saving", () => {
  assert.deepEqual(priceFor(run, "yearly"), { perMonth: 15, total: 180, billed: "yearly", saving: 36 });
});
test("yearly per-month rounds to cents", () => {
  assert.equal(priceFor({ monthly: 10, yearly: 100 }, "yearly").perMonth, 8.33);
  assert.equal(formatAmount(8.33), "8.33");
  assert.equal(formatAmount(12.5), "12.50");
  assert.equal(formatAmount(15), "15");
});
test("free plan and bad input", () => {
  assert.equal(billingNote({ monthly: 0, yearly: 0 }, "yearly"), "Free, no card needed");
  assert.equal(billingNote(run, "monthly"), "per month, billed monthly");
  assert.equal(billingNote(run, "yearly", "$"), "per month, billed $180 a year");
  assert.throws(() => priceFor(run, "weekly"));
  assert.throws(() => priceFor(null, "monthly"));
});

// ---- form validation ----
test("email validation", () => {
  for (const ok of ["a@b.co", "sam.lee+zine@example.com", "  padded@example.org  "]) assert.equal(emailProblem(ok), "", ok);
  for (const empty of ["", "   ", null, undefined]) assert.equal(emailProblem(empty), "empty");
  for (const no of ["nope", "a@b", "a@@b.co", "a b@c.co", "@b.co", "a@.co", "a@b..co", "a@b.co.", "x".repeat(250) + "@b.co"]) assert.equal(emailProblem(no), "invalid", no);
});
test("payload is normalised and carries the chosen plan", () => {
  const now = new Date("2030-01-02T03:04:05.000Z");
  assert.deepEqual(buildPayload({ email: " Sam@Example.com ", plan: "run", period: "yearly", now }), {
    email: "sam@example.com",
    plan: "run",
    billing: "yearly",
    source: "landing-page",
    requested_at: "2030-01-02T03:04:05.000Z",
  });
  assert.equal(buildPayload({ email: "a@b.co", now }).plan, "undecided");
  assert.equal(buildPayload({ email: "a@b.co", now }).billing, "monthly");
});

// ---- rendering and the baked page ----
test("render escapes content", () => {
  const evil = structuredClone(content);
  evil.hero.lede = `<img src=x onerror="alert(1)">`;
  evil.faq.items[0].q = `"><script>alert(1)</script>`;
  const html = renderPage(evil);
  assert.ok(!html.includes("<img src=x"));
  assert.ok(!html.includes("<script>alert"));
});
test("render is deterministic", () => {
  assert.equal(renderPage(content), renderPage(content));
  assert.equal(tearPath(42), tearPath(42));
  assert.notEqual(tearPath(42), tearPath(43));
  assert.ok(renderHead(content).includes("<title>"));
});
test("content hash changes when the content changes", () => {
  const other = structuredClone(content);
  other.hero.lines[0] = "Changed.";
  assert.notEqual(contentHash(content), contentHash(other));
});
test("index.html is baked from the current content.js (run `npm run bake` if this fails)", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.equal(bake(html), html);
  assert.ok(html.includes(`data-content="${contentHash(content)}"`));
});
test("the headline is in the HTML itself, before any script runs", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const line of content.hero.lines) assert.ok(html.includes(line));
});

console.log(`${passed} logic tests passed${process.exitCode ? ", some failed" : ""}`);
