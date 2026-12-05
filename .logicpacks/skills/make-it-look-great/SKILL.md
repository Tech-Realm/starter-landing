---
name: make-it-look-great
description: Restyle or extend the starter-landing page in the NovaMotion look (near-black, Fraunces headlines, Geist UI, one amber accent, dot-field hero) while keeping it static and LCP under 1.5 s on mobile. Use before changing index.html or assets/.
---
# Make it look great (starter-landing)

Use this when you restyle, extend or add a screen to this app. Follow the rules below exactly; they keep every screen in one
visual language (dark, calm, one warm accent, serif headlines) and keep the page fast on a phone.

## Where the look lives

- `assets/nova.css` lines 26-39: colour tokens, fonts, easing (`--ease`), buttons, cards, badges, `.rise` entrance.
- `assets/site.css`: layout of every section and the mobile breakpoints (860 px, 520 px).
- `assets/dotfield.js` (`mountDotField`): the hero canvas.
- `index.html` lines 28-40: the hero markup.

Run it first and look at it: `./dev.sh` (no keys needed), then open http://127.0.0.1:5173. Check 1440 px wide and 390 px wide.

## Colour (use the tokens, never new hex values)

| token | value | use |
|---|---|---|
| `--bg` | `#121212` | page background |
| `--panel` | `#1b1b1b` | cards, panels, inputs on hover |
| `--line` | `#2c2c2c` | 1 px borders and dividers |
| `--ink` | `#ececea` | body text and headlines |
| `--muted` | `#a3a3a1` | secondary text, labels |
| `--accent` | `#efb548` | ONE warm accent: the primary button, the one number or word that matters, focus rings |

- One accent per view. If two things are amber, one of them is wrong.
- No gradients on text, no glows, no drop shadows heavier than a 1 px line. Depth comes from `--panel` on `--bg`.
- Status colours are allowed only inside small badges (mock = amber, live = green).

## Type

- Headlines: **Fraunces** (`var(--display)`), weight 400-600, letter-spacing -0.02em, line-height 1.05. Big: `clamp(2.6rem, 7vw, 5.2rem)` for h1.
- UI and body: **Geist** (`var(--sans)`), 15-17 px, line-height 1.55. Labels, numbers, code, eyebrows: **Geist Mono** (`var(--mono)`), 11-13 px, uppercase with 0.12em tracking for eyebrows.
- Fonts are self-hosted woff2 from the OFL `@fontsource-variable` packages in `assets/fonts/`, with `font-display: swap`. Never add a Google Fonts link or a second font family.
- Line length 45-75 characters for paragraphs (`max-width: 60ch`).

## Composition: one asset carries the page, the UI is the hero

- Each view has ONE thing that carries it: on this page the hero headline over the dot field, then the HTML product preview (`.frame`) right under it. Everything else is quiet text on dark.
- No stock photos, no illustration packs, no icon soup. If you need an image, use a real capture of the app.
- Generous space: sections at least 96 px apart on desktop, 64 px on mobile. Align to one 1120 px column.

## Motion explains, it does not decorate

- Entrances: elements rise 14 px and fade in once, `0.8s cubic-bezier(0.22, 1, 0.36, 1)`, staggered 80 ms (`.rise .d1 .d2 ...`). Nothing loops except the hero field.
- Background field (if this view has one): canvas 2D dot matrix with slow wave lines, capped at 30 fps, devicePixelRatio capped at 1.5, paused when off-screen (IntersectionObserver) and in hidden tabs (visibilitychange), one still frame under `prefers-reduced-motion`. Quieter dots behind the headline so it always reads. No video backgrounds, no Lottie, no WebGL for decoration.
- Hover: border colour or 1 px lift only, 200 ms with the same easing.
- Every animation must respect `prefers-reduced-motion: reduce`.

## Mobile first (390 px)

- Design at 390 px first, then widen. No horizontal scroll at 390 px (`document.documentElement.scrollWidth <= 390`).
- Tap targets at least 44 px tall. Inputs at least 16 px font so iOS does not zoom.
- Stack columns below 720 px; keep the primary action visible without scrolling.

## Speed (LCP under 1.5 s on mobile)

- The LCP element is the headline text, not an image. Preload the Fraunces woff2 used by the h1.
- No render-blocking third-party scripts, no analytics in the template, no web fonts from CDNs.
- Images: WebP or AVIF, explicit width and height, `loading="lazy"` below the fold.
- Keep JS for the first view small: this page ships about 5 KB of JavaScript as one module; keep it under 15 KB.

## This template

### Hero (`index.html` lines 28-40, `assets/site.css` lines 12-19)
- One eyebrow (Geist Mono, uppercase), one h1 of at most six words over two lines, one accent word in amber (`<em>`), one lede of at most two lines at 1440 px, two buttons (primary amber + quiet), one fine-print line.
- The dot field (`assets/dotfield.js`, `mountDotField`) is the only moving thing on the page. Keep `calm` centred on the headline so dots stay faint behind the copy. Do not add a second canvas, a video or a gradient blob.
- The headline is the LCP element. Keep it text, keep the Fraunces preload in `<head>`.

### The product is the hero asset
- The preview under the hero (`.frame`) is built in HTML and CSS, not a screenshot, so it stays sharp and weighs nothing. Replace its content with your real product's screen: real labels, real numbers in Geist Mono, one amber chip.
- If you must use an image instead, use a real capture as WebP with width and height set, under 120 KB, and keep it below the fold on mobile.

### Sections
- Order: hero, product, features (3 cards), how it works (3 steps), one quote, FAQ (native `<details>`), waitlist, footer. Cut sections rather than add them.
- Feature cards: a mono number in amber (`01`), a Fraunces h3, two lines of muted text. No icons.
- Quotes: mark sample quotes as samples until you have real ones with permission.
- Sections rise once via `.reveal` (IntersectionObserver in `assets/main.js`).

### Waitlist form
- `submitSignup()` in `assets/main.js` stores the email in the browser only. To go live, POST to your own endpoint; keep any provider key on that server, never in this page.
- Show the result in the `role="status"` line; never use `alert()`.


## Checklist before you finish

- [ ] Only the six colour tokens are used; one amber accent per view.
- [ ] Headlines in Fraunces, UI in Geist, numbers and labels in Geist Mono; no new font files or font links.
- [ ] Entrance rises use `cubic-bezier(0.22, 1, 0.36, 1)` and run once; nothing else loops.
- [ ] `prefers-reduced-motion: reduce` shows a still page.
- [ ] 390 px wide: no horizontal scroll, tap targets >= 44 px, primary action above the fold.
- [ ] Lighthouse mobile: LCP < 1.5 s, CLS < 0.05.
- [ ] Exactly one h1; the hero headline is at most six words with one amber word.
- [ ] The product preview shows your real product, not lorem ipsum; sample quotes are labelled.
- [ ] `python3 scripts/check.py` prints ok.
- [ ] No key values anywhere (code, docs, screenshots). Keys are names in `.env.example` only.

## Verify

```bash
./dev.sh &
python3 scripts/check.py
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5173/
```
