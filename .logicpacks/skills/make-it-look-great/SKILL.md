---
name: make-it-look-great
description: Restyle or extend the starter-landing page in its print-shop look (uncoated paper, black ink, one spot blue, condensed Archivo headlines, a fan of zine pages as the hero object) and its hand-written motion, while keeping it static, dependency-free and LCP under 1.5 s on a phone. Use before changing content.js, assets/ or the HTML pages.
---
# Make it look great (starter-landing)

Use this when you restyle, extend or add a section to this page. The page looks like something that came off a small press:
paper, one black, one spot colour, big condensed type, sharp sheets with one corner cut off. Follow the rules below; they are
what keeps it from sliding back into a generic template.

## Where the look lives

- `content.js`: every word. Copy changes happen here and nowhere else, then `npm run bake`.
- `assets/site.css` lines 9-21: colour, font and spacing tokens. lines 41-48: the type roles and the headline line mask.
- `assets/site.css` lines 83-89: the hero. lines 417-451: every opening and reveal state. lines 456-462: the still version.
- `assets/render.js` lines 45-69 (`hero`): hero markup. lines 269-283 (`renderPage`): section order.
- `assets/motion.js`: one function per motion pattern. lines 26-35 (`scrub`) is the shared scroll loop, lines 267-325 (`halftone`) the cover canvas.
- `assets/logic.js` lines 14-22 (`priceFor`) and `assets/main.js` lines 61-101: pricing switch and form.

Run it first and look at it: `./dev.sh` (no keys needed), then open http://127.0.0.1:5320. Check 1440 px wide and 390 px wide.

## Colour (use the tokens, never new hex values)

| token | value | use |
|---|---|---|
| `--paper` | `#ecece6` | page background: cool, uncoated stock. Not cream. |
| `--stock` | `#dfdfd7` | one deeper paper for a section that needs to separate (How it works) |
| `--sheet` | `#fbfbf8` | a sheet lying on the paper: cards, plans, zine pages, text on blue or black |
| `--ink` | `#000` | type, rules, the marquee band, the call to action section |
| `--blue` | `#1f35ff` | THE spot colour: fills, the numbers section, hover fills, one headline line, focus rings |
| `--muted` | `#55554f` | secondary text on paper |
| `--alert` | `#ffb3a1` | form errors on black only |

- Two inks, like the product. If you want a different brand colour, change `--blue` and nothing else. Check white text on it stays at 4.5:1 or better.
- No gradients as decoration, no glass, no glow. The only gradients are drawn things (text lines, halftone dots).
- Shadows only under things that are physically lying on the page (zine pages, the envelope, the hover preview).
- Whole sections change colour (paper, black band, blue numbers, black call to action). Do not tint cards instead.

## Type

- Headlines: **Archivo** at width 62 (`font-stretch: 62%`), weight 800, line-height 0.86 to 0.9, sentence case with a full stop. Hero up to `10.4rem`, section heads `clamp(3rem, 9.4vw, 8.4rem)`.
- Body and UI: Archivo at normal width, weight 420, 17 px, line-height 1.5. Emphasis by weight 640, never by colour.
- Ledes, intros and FAQ answers: **Instrument Serif**, 21 to 26 px, line-height 1.22, at most about 30 characters wide next to a headline.
- The footer wordmark is the only wide setting (width 125, weight 900).
- No uppercase labels, no eyebrow lines above headings, no monospace except the JSON in the form slip.
- Headlines are written as explicit lines in `content.js` (`lines: [...]`). Keep hero lines to 16 characters so they fit 390 px.
- Fonts are two self-hosted woff2 files (OFL) in `assets/fonts/`. Never add a font link or a third family.

## Composition

- One object carries the page: the fan of five zine pages in the hero, drawn in CSS with a canvas halftone on the cover. It returns as the share image. Do not add a second hero object, a stock photo or an icon set.
- Paper things are sharp-cornered and have one corner cut (`clip-path` with `--cut`): plans, strip panels, step drawings, the form slip, previews. Interactive things are pills: buttons, the header, the billing switch, inputs. Do not mix the two.
- Structure is drawn with 2 px black rules (list rows, FAQ), not boxes.
- Numbers appear only where there is a real sequence (the four steps) or a real figure (the split-flap board).
- Left aligned, one wide column with `--gut` side margins. The only centred thing is the interlude sentence.
- Section order is in `renderPage`. Cut sections rather than add them.

## Motion

Each pattern is one function in `assets/motion.js` plus its states in `assets/site.css`. Rules that every pattern follows:

- Animate `transform` and `opacity` only. (Two user-triggered exceptions change layout on purpose: the strip widening and FAQ rows opening.)
- Start when the element is on screen, stop when it leaves: use `scrub(el, fn)` for scroll-linked work and `onEnter(els, fn)` for one-shot reveals. Do not add scroll listeners.
- Nothing loops except the marquee and the cover halftone, and both pause off screen and in hidden tabs. The halftone is capped at about 30 fps and a device pixel ratio of 2.
- One easing for everything that moves: `var(--ease)`.
- One orchestrated moment: the hero opening (shutters open line by line, copy fades up, the pages are dealt). Below it only headings reveal, line by line. Do not add fade-ups to paragraphs or cards.
- Hidden starting states live inside `@media (prefers-reduced-motion: no-preference)` and behind the `.js` class, so without JavaScript and with reduced motion everything is simply in its finished place. Keep new states there.
- The hero headline must be in place from the first paint: its reveal is a paper shutter over static text (`.sh`), not text sliding in from outside a mask. That is what keeps it the LCP element.
- No animation library. If a pattern is missing, write it the same way: under 60 lines, no dependencies.

## Mobile first (390 px)

- No horizontal scroll at 390 px. `main` clips the tilted marquee and the torn edges; keep wide decoration inside `main`.
- Tap targets at least 44 px. Inputs at 16 px or more.
- The hover list shows its previews inline as thumbnails on touch; the strip stacks and opens on tap; the process rail becomes a progress line down the left edge.
- The primary action is visible without scrolling.

## Speed

- First load is about 215 KB, most of it the two fonts. Budget 300 KB, enforced by `scripts/check.py`.
- LCP is the hero headline text. Keep both font preloads in `<head>`, keep the script a deferred module, keep the headline in the baked HTML.
- No images in the first view. If you add images below, give them width, height, alt and `loading="lazy"`.
- CLS is 0: headline lines never wrap (`white-space: nowrap`), flaps have fixed boxes, nothing is injected above existing content.

## Checklist before you finish

- [ ] Copy changed only in `content.js`, then `npm run bake`.
- [ ] Only the tokens are used; blue is the single accent.
- [ ] Headlines condensed 800 with a full stop; ledes in the serif; no uppercase labels or eyebrows.
- [ ] New paper things have the cut corner; new controls are pills with a visible focus ring.
- [ ] New motion uses `scrub` or `onEnter`, transforms and opacity only, with a still state under reduced motion and without JavaScript.
- [ ] 390 px wide: no horizontal scroll, tap targets 44 px, primary action above the fold.
- [ ] Phone LCP under 1.5 s with the headline as the LCP element; CLS under 0.02; first load under 300 KB.
- [ ] No inline scripts, styles or handlers; nothing from another origin.
- [ ] `npm test` passes.
- [ ] No key values anywhere. The form stays a demo until it posts to your own endpoint.

## Verify

```bash
./dev.sh &
npm test
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5320/
```
