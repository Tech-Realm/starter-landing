// The motion patterns, one small function each. No library. Rules every pattern follows:
// transforms and opacity only, work starts when the element is on screen and stops when it leaves,
// nothing runs in a hidden tab, and with reduced motion each pattern settles on its finished state.

export const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// ---- one shared scroll loop --------------------------------------------------------------
const jobs = new Set();
let queued = false;
function flush() {
  queued = false;
  jobs.forEach((job) => job());
}
function tick() {
  if (!queued && jobs.size) {
    queued = true;
    requestAnimationFrame(flush);
  }
}
window.addEventListener("scroll", tick, { passive: true });
window.addEventListener("resize", tick, { passive: true });

// Run fn(rect, viewportHeight) once per frame while el is on screen and the page scrolls.
export function scrub(el, fn) {
  if (!el) return;
  const job = () => fn(el.getBoundingClientRect(), window.innerHeight);
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      jobs.add(job);
      job();
    } else jobs.delete(job);
  }).observe(el);
}

// Call fn(el) the first time el comes into view.
export function onEnter(els, fn, margin = "0px 0px -12% 0px") {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          io.unobserve(e.target);
          fn(e.target);
        }
      }),
    { rootMargin: margin }
  );
  els.forEach((el) => io.observe(el));
}

// ---- hide-on-scroll pill header ------------------------------------------------------------
export function pillHeader(el) {
  if (!el) return;
  let last = window.scrollY;
  let hidden = false;
  jobs.add(() => {
    const y = window.scrollY;
    const next = y > 160 && y > last + 4 ? true : y < last - 4 || y < 160 ? false : hidden;
    if (next !== hidden && !el.contains(document.activeElement)) {
      hidden = next;
      el.classList.toggle("is-away", hidden && !calm);
    }
    last = y;
  });
  el.addEventListener("focusin", () => {
    hidden = false;
    el.classList.remove("is-away");
  });
}

// ---- line-by-line masked reveal -------------------------------------------------------------
export function lineReveal(els) {
  onEnter(els, (el) => el.classList.add("in"));
}

// ---- marquee: CSS moves it, this only pauses it off screen ------------------------------------
export function marquee(el) {
  if (!el) return;
  new IntersectionObserver(([e]) => el.classList.toggle("is-run", e.isIntersecting)).observe(el);
}

// ---- hoverable list with a following preview ----------------------------------------------------
export function hoverList(list) {
  if (!list || !fine) return;
  const float = document.createElement("div");
  float.className = "hl-float";
  float.setAttribute("aria-hidden", "true");
  list.querySelectorAll(".hl-row").forEach((row) => {
    const pv = row.querySelector(".pv");
    if (pv) float.appendChild(pv.cloneNode(true)).dataset.kind = row.dataset.kind;
  });
  document.body.appendChild(float);
  list.classList.add("has-float");

  let tx = 0, ty = 0, x = 0, y = 0, raf = 0, on = false;
  const step = () => {
    const dx = tx - x;
    x += dx * (calm ? 1 : 0.16);
    y += (ty - y) * (calm ? 1 : 0.16);
    float.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${clamp(dx * 0.06, -9, 9).toFixed(2)}deg)`;
    raf = on && (Math.abs(dx) > 0.2 || Math.abs(ty - y) > 0.2) ? requestAnimationFrame(step) : 0;
  };
  const show = (kind) => float.querySelectorAll(".pv").forEach((p) => p.classList.toggle("on", p.dataset.kind === kind));
  list.addEventListener("pointermove", (e) => {
    tx = e.clientX + 28;
    ty = e.clientY - 150;
    if (!on) {
      on = true;
      x = tx;
      y = ty;
      float.classList.add("on");
    }
    const row = e.target.closest(".hl-row");
    if (row) show(row.dataset.kind);
    if (!raf) raf = requestAnimationFrame(step);
  });
  const leave = () => {
    on = false;
    float.classList.remove("on");
  };
  list.addEventListener("pointerleave", leave);
  window.addEventListener("scroll", () => on && leave(), { passive: true });
}

// ---- expanding strip -------------------------------------------------------------------------------
export function strip(el) {
  if (!el) return;
  const panels = [...el.querySelectorAll(".sp")];
  const open = (p) =>
    panels.forEach((q) => {
      const is = q === p;
      q.classList.toggle("is-open", is);
      q.querySelector(".sp-btn").setAttribute("aria-expanded", String(is));
    });
  panels.forEach((p) => {
    p.querySelector(".sp-btn").addEventListener("click", () => open(p));
    if (fine) p.addEventListener("pointerenter", () => open(p));
  });
}

// ---- sticky process rail ---------------------------------------------------------------------------
export function rail(el) {
  if (!el) return;
  const steps = [...el.querySelectorAll("[data-step]")];
  const col = el.querySelector("[data-rail-col]");
  const bar = el.querySelector("[data-rail-bar]");
  const index = [...el.querySelectorAll(".rail-index li")];
  const list = el.querySelector(".steps");
  const setActive = (i) => {
    if (col) col.style.transform = `translate3d(0,${(-i * 100) / steps.length}%,0)`;
    index.forEach((li, k) => li.classList.toggle("on", k === i));
  };
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && setActive(steps.indexOf(e.target))),
    { rootMargin: "-45% 0px -45% 0px" }
  );
  steps.forEach((s) => io.observe(s));
  onEnter(steps, (s) => s.classList.add("in"), "0px 0px -25% 0px");
  scrub(list, (r, vh) => {
    const p = clamp((vh * 0.5 - r.top) / r.height);
    bar.style.transform = `scale3d(${p.toFixed(4)},1,1)`;
    list.style.setProperty("--p", p.toFixed(4));
  });
}

// ---- torn-paper wipe between two sections --------------------------------------------------------------
// The second section slides over the pinned first one (CSS sticky does the wipe).
// The scrub adds the pull: the covered headline sinks back, the torn edge drags sideways.
export function wipe(el) {
  if (!el || calm) return;
  const under = el.querySelector("[data-wipe-under]");
  const over = el.querySelector(".numbers");
  const top = el.querySelector(".tear-top");
  const bot = el.querySelector(".tear-bot");
  scrub(over, (r, vh) => {
    const p = clamp(1 - r.top / vh);
    under.style.transform = `translate3d(0,${(-p * 9).toFixed(2)}vh,0) scale(${(1 - p * 0.1).toFixed(4)})`;
    under.style.opacity = (1 - p * 0.75).toFixed(3);
    top.style.transform = `translate3d(${(-p * 14).toFixed(2)}%,0,0)`;
    const q = clamp(1 - r.bottom / vh);
    bot.style.transform = `translate3d(${(-30 + q * 14).toFixed(2)}%,0,0) scaleY(-1)`;
  });
}

// ---- split-flap board ----------------------------------------------------------------------------------
const GLYPHS = "0123456789";
function buildFlap(el) {
  const ch = el.textContent;
  el.textContent = "";
  const part = (cls) => {
    const s = document.createElement("span");
    s.className = `fl ${cls}`;
    s.appendChild(document.createElement("b")).textContent = ch;
    return el.appendChild(s);
  };
  // back: next glyph top / current glyph bottom. leaves: current top falls, next bottom lands.
  return { el, target: ch, top: part("fl-t"), bot: part("fl-b"), fall: part("fl-t fl-leaf"), land: part("fl-b fl-leaf fl-land") };
}
const setGlyph = (part, ch) => (part.firstChild.textContent = ch);
function flipTo(f, from, to, ms) {
  setGlyph(f.top, to);
  setGlyph(f.land, to);
  setGlyph(f.fall, from);
  setGlyph(f.bot, from);
  const a = f.fall.animate([{ transform: "rotateX(0deg)" }, { transform: "rotateX(-90deg)" }], { duration: ms, easing: "ease-in", fill: "forwards" });
  const b = f.land.animate([{ transform: "rotateX(90deg)" }, { transform: "rotateX(0deg)" }], { duration: ms, delay: ms, easing: "ease-out", fill: "both" });
  return b.finished.then(() => {
    setGlyph(f.bot, to);
    setGlyph(f.fall, to);
    a.cancel();
    b.cancel();
  });
}
// Each flap rolls through the digits until it reaches its own, one flap after the other.
export function flapBoard(boards, { spins = 1 } = {}) {
  if (calm || !("animate" in Element.prototype)) return;
  boards.forEach((board) => {
    const flaps = [...board.querySelectorAll(".flap")].map(buildFlap);
    flaps.forEach((f) => {
      if (!GLYPHS.includes(f.target)) return;
      [f.top, f.bot, f.fall, f.land].forEach((p) => setGlyph(p, "0"));
    });
    onEnter([board], async () => {
      await Promise.all(
        flaps.map(async (f, i) => {
          if (!GLYPHS.includes(f.target)) return;
          let cur = 0;
          const end = GLYPHS.indexOf(f.target) + GLYPHS.length * spins;
          await new Promise((r) => setTimeout(r, i * 140));
          for (let k = 1; k <= end; k++) {
            const next = k % GLYPHS.length;
            await flipTo(f, GLYPHS[cur], GLYPHS[next], k > end - 3 ? 95 : 42);
            cur = next;
          }
        })
      );
    });
  });
}

// ---- hero: card fan + halftone ----------------------------------------------------------------------------
// The fan lifts and spreads as the hero scrolls away, and leans a little toward the pointer.
export function fan(el) {
  if (!el || calm) return;
  const inner = el.querySelector(".fan-in");
  let p = 0, mx = 0, my = 0;
  const apply = () => {
    inner.style.transform = `translate3d(${(mx * 10).toFixed(1)}px,${(-p * 70 + my * 8).toFixed(1)}px,0) rotate(${(p * -7 + mx * 1.6).toFixed(2)}deg)`;
    el.style.setProperty("--spread", (1 + p * 0.5).toFixed(3));
  };
  scrub(el.closest(".hero"), (r) => {
    p = clamp(-r.top / r.height);
    apply();
  });
  if (fine) {
    let raf = 0;
    el.closest(".hero").addEventListener("pointermove", (e) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(() => ((raf = 0), apply()));
    });
  }
}

// A halftone sun on the zine cover: a grid of dots whose size follows a slow moving light.
export function halftone(canvas) {
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const ink = getComputedStyle(canvas).color;
  let w = 0, h = 0, raf = 0, seen = false, last = 0;
  const size = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = Math.max(2, Math.round(r.width * dpr));
    h = canvas.height = Math.max(2, Math.round(r.height * dpr));
  };
  const draw = (t) => {
    const cell = w / 17;
    const cx = w * (0.5 + Math.sin(t * 0.00042) * 0.07);
    const cy = h * (0.5 + Math.cos(t * 0.00031) * 0.05);
    const reach = Math.min(w, h) * 0.43;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ink;
    ctx.beginPath();
    for (let row = 0, y = cell / 2; y < h + cell; row++, y += cell * 0.866) {
      for (let x = row % 2 ? cell : cell / 2; x < w + cell; x += cell) {
        const d = Math.hypot(x - cx, y - cy) / reach;
        const v = clamp(1.08 - d + Math.sin(d * 9 - t * 0.0016) * 0.06);
        if (v < 0.04) continue;
        const rad = v * cell * 0.56;
        ctx.moveTo(x + rad, y);
        ctx.arc(x, y, rad, 0, 6.2832);
      }
    }
    ctx.fill();
  };
  const loop = (t) => {
    raf = 0;
    if (t - last > 32) {
      last = t;
      draw(t);
    }
    if (seen && !document.hidden) raf = requestAnimationFrame(loop);
  };
  const wake = () => {
    if (!calm && seen && !document.hidden && !raf) raf = requestAnimationFrame(loop);
  };
  size();
  draw(calm ? 2400 : performance.now());
  canvas.classList.add("is-live");
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    wake();
  }).observe(canvas);
  document.addEventListener("visibilitychange", wake);
  let rt = 0;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      size();
      draw(performance.now());
    }, 150);
  });
}

// ---- dock footer -----------------------------------------------------------------------------------------
// The footer sits under the page and is uncovered by the last section. Only when it fits the screen.
export function dock(el) {
  if (!el) return;
  const fit = () => document.documentElement.classList.toggle("has-dock", el.offsetHeight <= window.innerHeight);
  fit();
  window.addEventListener("resize", fit, { passive: true });
  // The cut in the wordmark opens once the last section has cleared most of the footer.
  const wm = el.querySelector("[data-wm]");
  const lastSection = el.previousElementSibling && el.previousElementSibling.lastElementChild;
  if (wm && lastSection) scrub(lastSection, (r, vh) => r.bottom < vh * 0.72 && wm.classList.add("in"));
}
