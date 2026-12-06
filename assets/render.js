// Layout: turns content.js into the page markup. No DOM access, so the same file runs
// in the browser (assets/main.js) and in node (scripts/bake.mjs, scripts/test-logic.mjs).
import { billingNote, formatAmount, priceFor } from "./logic.js";

export const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Headline lines wrapped for the masked reveal: the outer span clips, the inner one slides.
const lines = (arr) => arr.map((l) => `<span class="ln"><span class="ln-i">${esc(l)}</span></span>`).join("");

// The hero headline is one block of text with a paper shutter over each line. The text is in place from the
// first paint (so it is the largest contentful paint) and the shutters open line by line.
const heroLines = (arr) =>
  arr.map((l) => `<span>${esc(l)}</span>`).join(" <br>") + arr.map(() => `<i class="sh" aria-hidden="true"></i>`).join("");

const mark = `<svg class="mark" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M2 2h20v10L12 22H2z"/><path d="M16 23l7-7v7z"/></svg>`;

// A deterministic torn edge. Same seed, same tear, so the baked page never changes by itself.
export function tearPath(seed, w = 2000, h = 40, n = 170) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let d = `M0 ${h}L0 ${h * 0.5}`;
  let drift = 0;
  for (let i = 1; i <= n; i++) {
    drift = drift * 0.82 + (rnd() - 0.5) * 0.34;
    const nick = rnd() > 0.93 ? rnd() * 0.3 : 0;
    const y = Math.min(0.94, Math.max(0.06, 0.46 + drift + (rnd() - 0.5) * 0.2 - nick));
    d += `L${((i / n) * w).toFixed(1)} ${(y * h).toFixed(1)}`;
  }
  return d + `L${w} ${h}Z`;
}

const tear = (cls, seed) =>
  `<svg class="tear ${cls}" viewBox="0 0 2000 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="tear-fibre" d="${tearPath(seed + 7)}"/><path class="tear-sheet" transform="translate(0 7)" d="${tearPath(seed)}"/></svg>`;

function header(c) {
  return `<a class="skip" href="#main">Skip to content</a>
<header class="pill" data-pill>
  <a class="pill-brand" href="#top" aria-label="${esc(c.brand.name)}, back to top">${mark}<span>${esc(c.brand.name)}</span></a>
  <nav class="pill-nav" aria-label="Main">${c.nav.map((n) => `<a href="${esc(n.href)}">${esc(n.label)}</a>`).join("")}</nav>
  <a class="btn btn-s btn-paper" href="${esc(c.hero.primary.href)}"><span>${esc(c.hero.primary.label)}</span></a>
</header>`;
}

function hero(c) {
  const h = c.hero;
  const z = h.zine;
  return `<section class="hero" id="top">
  <div class="marks" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <div class="hero-copy">
    <h1 class="hero-h">${heroLines(h.lines)}</h1>
    <p class="hero-lede serif">${esc(h.lede)}</p>
    <div class="hero-cta">
      <a class="btn" href="${esc(h.primary.href)}"><span>${esc(h.primary.label)}</span></a>
      <a class="btn btn-ghost" href="${esc(h.secondary.href)}"><span>${esc(h.secondary.label)}</span></a>
    </div>
    <p class="hero-spec"><span class="bar" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>${esc(h.spec)}</p>
  </div>
  <div class="fan" aria-hidden="true" data-fan>
    <div class="fan-in">
      <div class="pg pg-1"><div class="pg-face pg-text"><b>${esc(z.inside[0])}</b><i class="tx"></i><i class="tx tx-s"></i></div></div>
      <div class="pg pg-2"><div class="pg-face pg-num"><b>${esc(z.number)}</b><span>${esc(z.inside[1])}</span></div></div>
      <div class="pg pg-3"><div class="pg-face pg-photo"><i class="ph"></i><span>${esc(z.inside[2])}</span><i class="tx tx-s"></i></div></div>
      <div class="pg pg-4"><div class="pg-face pg-dot"><i class="disc"></i><span>${esc(z.inside[1])}</span><i class="tx tx-s"></i></div></div>
      <div class="pg pg-5"><div class="pg-face pg-cover"><div class="ht"><canvas data-halftone width="10" height="10"></canvas></div><b>${z.title.map(esc).join("<br>")}</b><span>${esc(z.issue)}</span><i class="staple"></i><i class="staple staple-2"></i></div></div>
    </div>
  </div>
</section>`;
}

function marquee(c) {
  const set = (hidden) =>
    `<ul class="mq-set"${hidden ? ' aria-hidden="true"' : ""}>${c.marquee.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
  return `<div class="marquee" data-marquee role="group" aria-label="${esc(c.marquee.label)}"><div class="mq-track">${set(false)}${set(true)}</div></div>`;
}

const previews = {
  text: `<i class="pv-cap"></i><i class="pv-head"></i><i class="pv-lines"></i>`,
  photo: `<i class="pv-sun"></i><i class="pv-dots"></i>`,
  shot: `<i class="pv-bub"></i><i class="pv-bub pv-bub-r"></i><i class="pv-bub pv-bub-s"></i>`,
  hand: `<svg viewBox="0 0 100 125" aria-hidden="true" focusable="false"><path d="M12 30c8-9 12 9 20 0s12 9 20 0 12 9 20 0 10 6 16 2M12 54c8-9 12 9 20 0s12 9 20 0 12 9 20 0M12 78c8-9 12 9 20 0s12 9 20 0 12 9 20 0 10 6 16 2M12 102c8-9 12 9 20 0s9 6 14 2"/></svg>`,
  link: `<i class="pv-code"></i><i class="pv-url"></i>`,
};

function sources(c) {
  const s = c.sources;
  return `<section class="sec sources" id="sources">
  <div class="sec-head">
    <h2 class="h2" data-reveal>${lines(s.lines)}</h2>
    <p class="serif sec-intro">${esc(s.intro)}</p>
  </div>
  <ul class="hl" data-hoverlist>${s.items
    .map(
      (it) => `
    <li class="hl-row" data-kind="${esc(it.kind)}">
      <h3 class="hl-name">${esc(it.name)}</h3>
      <p class="hl-note">${esc(it.note)}</p>
      <div class="pv pv-${esc(it.kind)}" aria-hidden="true">${previews[it.kind] || ""}</div>
    </li>`
    )
    .join("")}
  </ul>
</section>`;
}

function formats(c) {
  const f = c.formats;
  return `<section class="sec formats" id="formats">
  <div class="sec-head">
    <h2 class="h2" data-reveal>${lines(f.lines)}</h2>
    <p class="serif sec-intro">${esc(f.intro)}</p>
  </div>
  <div class="strip" data-strip>${f.items
    .map(
      (it, i) => `
    <article class="sp sp-${esc(it.tone)}${i === 0 ? " is-open" : ""}">
      <h3 class="sp-h"><button class="sp-btn" type="button" aria-expanded="${i === 0}" aria-controls="sp-body-${i}"><span class="sp-name">${esc(it.name)}</span><span class="sp-size">${esc(it.size)}</span></button></h3>
      <div class="sp-body" id="sp-body-${i}"><div class="sp-in">
        <p class="serif sp-text">${esc(it.body)}</p>
        <dl class="sp-specs">${it.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        <div class="sp-art sp-art-${i}" aria-hidden="true"><i></i></div>
      </div></div>
    </article>`
    )
    .join("")}
  </div>
</section>`;
}

const stepArt = {
  drop: (s) => `<div class="art art-drop" aria-hidden="true">${(s.files || []).map((f) => `<span class="chip">${esc(f)}</span>`).join("")}<i class="tray"></i></div>`,
  layout: () => `<div class="art art-layout" aria-hidden="true"><div class="spread"><i class="b b1"></i><i class="b b2"></i><i class="b b3"></i><i class="b b4"></i><i class="b b5"></i><i class="b b6"></i></div></div>`,
  proof: (s) => `<div class="art art-proof" aria-hidden="true"><div class="phone"><i class="pp pp-1"></i><i class="pp pp-2"></i><span class="ok">${esc(s.action || "")}</span></div></div>`,
  post: (s) => `<div class="art art-post" aria-hidden="true"><div class="env"><i class="stamp"></i><span class="addr">${(s.to || []).map(esc).join("<br>")}</span></div></div>`,
};

function process(c) {
  const p = c.process;
  const n = p.steps.length;
  return `<section class="sec process" id="process">
  <div class="rail" data-rail>
    <div class="rail-pin">
      <h2 class="h2" data-reveal>${lines(p.lines)}</h2>
      <div class="rail-meter" aria-hidden="true">
        <span class="rail-num"><span class="rail-col" data-rail-col>${p.steps.map((_, i) => `<b>${i + 1}</b>`).join("")}</span></span>
        <span class="rail-of">of ${n}</span>
        <span class="rail-bar"><i data-rail-bar></i></span>
      </div>
      <ol class="rail-index" aria-hidden="true">${p.steps.map((s, i) => `<li${i === 0 ? ' class="on"' : ""}>${esc(s.title)}</li>`).join("")}</ol>
    </div>
    <ol class="steps">${p.steps
      .map(
        (s, i) => `
      <li class="step" data-step>
        ${(stepArt[s.art] || (() => ""))(s)}
        <div class="step-copy"><span class="step-n" aria-hidden="true">${i + 1}</span><h3 class="h3">${esc(s.title)}</h3><p>${esc(s.body)}</p></div>
      </li>`
      )
      .join("")}
    </ol>
  </div>
</section>`;
}

const flaps = (value) =>
  `<span class="flaps" data-flaps="${esc(value)}"><span class="vh">${esc(value)}</span>${String(value)
    .split("")
    .map((ch) => `<span class="flap" aria-hidden="true">${esc(ch)}</span>`)
    .join("")}</span>`;

function wipe(c) {
  const nb = c.numbers;
  return `<div class="wipe" data-wipe>
  <section class="interlude" aria-label="${esc(c.interlude.lines.join(" "))}">
    <p class="interlude-t" data-wipe-under>${lines(c.interlude.lines)}</p>
  </section>
  <section class="numbers" id="numbers">
    ${tear("tear-top", 4211)}
    <div class="numbers-in">
      <h2 class="h2" data-reveal>${lines(nb.lines)}</h2>
      <ul class="stats">${nb.items.map((it) => `<li class="stat">${flaps(it.value)}<p>${esc(it.label)}</p></li>`).join("")}</ul>
      <p class="fine">${esc(nb.note)}</p>
    </div>
    ${tear("tear-bot", 977)}
  </section>
</div>`;
}

function pricing(c) {
  const p = c.pricing;
  return `<section class="sec pricing" id="pricing" data-pricing>
  <div class="sec-head">
    <h2 class="h2" data-reveal>${lines(p.lines)}</h2>
    <p class="serif sec-intro">${esc(p.intro)}</p>
  </div>
  <div class="bill" role="group" aria-label="Billing period">
    <button type="button" class="bill-b" data-bill="monthly" aria-pressed="true">${esc(p.periods.monthly)}</button>
    <button type="button" class="bill-b" data-bill="yearly" aria-pressed="false">${esc(p.periods.yearly)} <span class="bill-tag">${esc(p.yearlyBadge)}</span></button>
  </div>
  <div class="plans">${p.plans
    .map(
      (pl) => `
    <article class="plan${pl.featured ? " plan-f" : ""}" data-plan="${esc(pl.id)}">
      <h3 class="plan-name">${esc(pl.name)}</h3>
      <p class="plan-price"><span class="cur">${esc(p.currency)}</span><span class="amt" data-amt>${formatAmount(priceFor(pl, "monthly").perMonth)}</span></p>
      <p class="plan-note" data-note>${esc(billingNote(pl, "monthly", p.currency))}</p>
      <p class="serif plan-blurb">${esc(pl.blurb)}</p>
      <ul class="plan-list">${pl.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      <a class="btn${pl.featured ? " btn-paper" : " btn-ghost"}" href="#${esc(c.cta.id)}" data-pick="${esc(pl.id)}" aria-label="${esc(pl.cta)} on the ${esc(pl.name)} plan"><span>${esc(pl.cta)}</span></a>
    </article>`
    )
    .join("")}
  </div>
  <p class="fine">${esc(p.note)}</p>
</section>`;
}

function faq(c) {
  const f = c.faq;
  return `<section class="sec faq" id="faq">
  <div class="sec-head"><h2 class="h2" data-reveal>${lines(f.lines)}</h2></div>
  <div class="qa">${f.items
    .map((it) => `
    <details class="q"><summary><h3 class="q-h">${esc(it.q)}</h3><i class="q-x" aria-hidden="true"></i></summary><p class="serif q-a">${esc(it.a)}</p></details>`)
    .join("")}
  </div>
</section>`;
}

function cta(c) {
  const t = c.cta;
  return `<section class="cta" id="${esc(t.id)}">
  <div class="cta-in">
    <h2 class="h2 cta-h" data-reveal>${lines(t.lines)}</h2>
    <p class="serif cta-body">${esc(t.body)}</p>
    <form class="ea" data-form action="#${esc(t.id)}" method="get" novalidate>
      <label class="ea-label" for="ea-email">${esc(t.label)}</label>
      <div class="ea-row">
        <input class="ea-input" id="ea-email" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" required placeholder="${esc(t.placeholder)}" aria-describedby="ea-msg">
        <button class="btn btn-paper" type="submit"><span>${esc(t.button)}</span></button>
      </div>
      <p class="ea-msg" id="ea-msg" role="alert"></p>
      <p class="fine">${esc(t.fine)}</p>
    </form>
    <div class="slip" data-slip hidden tabindex="-1">
      <h3 class="h3">${esc(t.success)}</h3>
      <p>${esc(t.demo)}</p>
      <pre class="slip-pre"><code data-slip-code></code></pre>
      <button class="link" type="button" data-slip-reset>${esc(t.reset)}</button>
    </div>
  </div>
</section>`;
}

function footer(c) {
  const f = c.footer;
  const name = esc(c.brand.name);
  return `<footer class="dock" data-dock>
  <div class="dither" aria-hidden="true"></div>
  <div class="dock-in">
    <p class="dock-blurb serif">${esc(f.blurb)}</p>
    <ul class="dock-links">${f.links.map((l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`).join("")}</ul>
    <p class="fine dock-note">${esc(f.note)}</p>
  </div>
  <div class="wm" data-wm aria-hidden="true"><span class="wm-a">${name}</span><span class="wm-b">${name}</span></div>
</footer>`;
}

export function renderPage(c) {
  return `${header(c)}
<main id="main">
${hero(c)}
${marquee(c)}
${sources(c)}
${formats(c)}
${process(c)}
${wipe(c)}
${pricing(c)}
${faq(c)}
${cta(c)}
</main>
${footer(c)}`;
}

export function renderHead(c) {
  const m = c.meta;
  return `<title>${esc(m.title)}</title>
<meta name="description" content="${esc(m.description)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(m.title)}">
<meta property="og:description" content="${esc(m.description)}">
<meta property="og:image" content="${esc(m.ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`;
}
