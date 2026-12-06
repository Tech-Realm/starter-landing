// Wires the page together: content -> markup (only when index.html is stale), then motion, pricing and the form.
import content from "../content.js";
import { billingNote, buildPayload, contentHash, emailProblem, formatAmount, priceFor } from "./logic.js";
import { renderPage } from "./render.js";
import * as motion from "./motion.js";

const root = document.documentElement;
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

// index.html already contains the page, baked from content.js by `npm run bake`.
// If content.js changed since then, render it again here so an edit shows up on reload.
const app = $("[data-app]");
if (app && root.dataset.content !== contentHash(content)) {
  app.innerHTML = renderPage(content);
  document.title = content.meta.title;
}

root.classList.add("js");

// ---- motion ------------------------------------------------------------------------------------
motion.pillHeader($("[data-pill]"));
motion.lineReveal($$("[data-reveal]"));
motion.marquee($("[data-marquee]"));
motion.hoverList($("[data-hoverlist]"));
motion.strip($("[data-strip]"));
motion.rail($("[data-rail]"));
motion.wipe($("[data-wipe]"));
motion.flapBoard($$("[data-flaps]"));
motion.fan($("[data-fan]"));
motion.halftone($("[data-halftone]"));
motion.dock($("[data-dock]"));

// ---- pricing: monthly / yearly --------------------------------------------------------------------
const state = { period: "monthly", plan: "" };
const pricing = $("[data-pricing]");
if (pricing) {
  const setPeriod = (period) => {
    state.period = period;
    $$("[data-bill]", pricing).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.bill === period)));
    pricing.dataset.period = period;
    $$("[data-plan]", pricing).forEach((card) => {
      const plan = content.pricing.plans.find((p) => p.id === card.dataset.plan);
      if (!plan) return;
      const amt = $("[data-amt]", card);
      const next = formatAmount(priceFor(plan, period).perMonth);
      if (amt.textContent !== next) {
        amt.textContent = next;
        if (!motion.calm && amt.animate) {
          amt.animate([{ transform: "translate3d(0,45%,0)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,.9,.2,1)" });
        }
      }
      $("[data-note]", card).textContent = billingNote(plan, period, content.pricing.currency);
    });
  };
  $$("[data-bill]", pricing).forEach((b) => b.addEventListener("click", () => setPeriod(b.dataset.bill)));
  $$("[data-pick]", pricing).forEach((a) => a.addEventListener("click", () => (state.plan = a.dataset.pick)));
}

// ---- early access form (demo) ------------------------------------------------------------------------
const form = $("[data-form]");
if (form) {
  const input = $("input[name=email]", form);
  const msg = $(".ea-msg", form);
  const slip = $("[data-slip]");
  const fail = (problem) => {
    msg.textContent = problem ? content.cta.errors[problem] : "";
    input.setAttribute("aria-invalid", String(Boolean(problem)));
  };
  input.addEventListener("input", () => input.getAttribute("aria-invalid") === "true" && fail(emailProblem(input.value)));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const problem = emailProblem(input.value);
    fail(problem);
    if (problem) return input.focus();
    const payload = buildPayload({ email: input.value, plan: state.plan, period: state.period });

    // DEMO: nothing leaves the browser. To go live, send `payload` to your own endpoint here, for example:
    //
    //   const res = await fetch("/api/early-access", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify(payload),
    //   });
    //   if (!res.ok) return fail("invalid"); // or show your own "try again" message
    //
    // Then add that origin to connect-src in the Content-Security-Policy (index.html and _headers).
    // Keep any provider key on the server behind that endpoint, never in this page.

    $("[data-slip-code]", slip).textContent = `POST /api/early-access\n${JSON.stringify(payload, null, 2)}`;
    form.hidden = true;
    slip.hidden = false;
    slip.focus();
  });
  $("[data-slip-reset]", slip).addEventListener("click", () => {
    slip.hidden = true;
    form.hidden = false;
    input.value = "";
    input.focus();
  });
}
