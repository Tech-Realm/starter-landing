// Pure functions: no DOM, no network. Imported by the page and by the tests (node scripts/test-logic.mjs).

// Stable short hash of the content object. index.html stores the hash it was baked from,
// so the page knows when content.js has changed and must re-render itself.
export function contentHash(content) {
  const s = JSON.stringify(content);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

// What a plan costs for a billing period.
// monthly -> the monthly price. yearly -> the yearly price shown per month, plus the yearly total.
export function priceFor(plan, period) {
  if (!plan) throw new Error("priceFor: plan is required");
  if (period !== "monthly" && period !== "yearly") throw new Error("priceFor: period must be monthly or yearly");
  if (period === "monthly") {
    return { perMonth: plan.monthly, total: plan.monthly, billed: "monthly", saving: 0 };
  }
  const perMonth = Math.round((plan.yearly / 12) * 100) / 100;
  return { perMonth, total: plan.yearly, billed: "yearly", saving: Math.max(0, plan.monthly * 12 - plan.yearly) };
}

// 15 -> "15", 12.5 -> "12.50"
export function formatAmount(n) {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

// The small line under a price.
export function billingNote(plan, period, currency = "$") {
  const p = priceFor(plan, period);
  if (p.total === 0) return "Free, no card needed";
  if (period === "monthly") return "per month, billed monthly";
  return `per month, billed ${currency}${formatAmount(p.total)} a year`;
}

// Returns "" when the address is fine, otherwise "empty" or "invalid".
export function emailProblem(value) {
  const v = String(value == null ? "" : value).trim();
  if (!v) return "empty";
  if (v.length > 254) return "invalid";
  // one @, something before it, a dot in the domain, no spaces
  if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v)) return "invalid";
  return "";
}

// The JSON body the form would send.
export function buildPayload({ email, plan, period, now }) {
  return {
    email: String(email).trim().toLowerCase(),
    plan: plan || "undecided",
    billing: period === "yearly" ? "yearly" : "monthly",
    source: "landing-page",
    requested_at: (now || new Date()).toISOString(),
  };
}
