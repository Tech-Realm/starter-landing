# starter-landing

[![Edit this app](https://logicpacks.io/badge/edit.svg)](https://logicpacks.io/Tech-Realm/starter-landing/edit)

A static marketing landing page with hand-written motion: a staged hero with a fan of printed pages, a marquee, a hover list with a following preview, an expanding strip, a sticky process rail, a torn-paper wipe between sections, split-flap numbers, pricing with a monthly/yearly switch, an FAQ, an early access form and a dock footer. Plain HTML, CSS and JavaScript modules: no framework, no build step, no dependencies, about 215 KB on first load including fonts.

The product on the page, Offcut, is made up. Every word of it sits in one file so you can replace it with yours.

![starter-landing screenshot](docs/screenshot.png)

Live demo: https://landing.demo.logicpacks.io/

Open as a pack: https://logicpacks.io/Tech-Realm/starter-landing

## Run it (one command, no keys)

```bash
./dev.sh
```

Then open http://127.0.0.1:5320. `npm run dev` does the same. It needs only `python3` (or Node for `npx serve`). Set `PORT` to change the port.

## Test

```bash
npm test
```

Runs two dependency-free checks in a few seconds, with no browser and no network:

- `python3 scripts/check.py`: every local link, asset and anchor resolves, nothing loads from another origin, each page has a Content-Security-Policy and no inline scripts, handlers or styles, images have alt text and sizes, headings are in order, `_headers` carries the same policy, first load stays under 300 KB.
- `node scripts/test-logic.mjs`: the content file loads and is complete, the pricing switch maths, the email validation, the form payload, escaping in the renderer, and that `index.html` is in step with `content.js`.

## Make it yours

1. Open `content.js`. It holds the product name, headline lines, section copy, the three plans and their prices, the FAQ, the form messages and the footer links. Change what you need.
2. Reload the page. It notices that `content.js` changed and draws itself from the new copy.
3. Run `npm run bake`. This writes the same copy into `index.html`, so the page is complete for search engines and for visitors without JavaScript, and the headline paints before any script runs. `npm test` fails if you forget.
4. Colours and type are tokens at the top of `assets/site.css`. Change `--blue` to re-ink the whole page.
5. Replace `favicon.svg` and `og.png`. The share image is drawn by `docs/og.html`: open it at 1200 x 630 and take a screenshot. Social networks want an absolute address for the share image, so once you have a domain, set `meta.ogImage` in `content.js` to the full address and bake again.

Things `content.js` does not cover: `404.html` (edit it directly, it is short) and the drawings inside the page (the zine pages, step drawings and previews are CSS in `assets/site.css`, with their markup in `assets/render.js`).

## The early access form

It is a demo. It validates the address and then shows the request it would send; nothing leaves the browser. To make it real, open `assets/main.js`, find the comment that starts with DEMO, and send the payload to your own endpoint there. Then allow that origin in `connect-src` in the Content-Security-Policy (the meta tag in `index.html` and the `_headers` file). Keep any provider key on the server behind that endpoint, never in this page, and list its NAME in `.env.example`.

## What is mocked

- The form: no request is made (see above).
- The prices, figures and product: sample content for a fictional company. There are no testimonials and no customer logos.

## Deploy

Upload the folder as it is to any static host. There is nothing to build.

- Cloudflare Pages / Netlify: the `_headers` file sets the Content-Security-Policy and the other security headers. `404.html` is picked up automatically.
- Every address in the page is relative, so it works from a sub-path such as `/starter-landing/` as well as from a domain root.
- Docker: `docker build -t starter-landing . && docker run -p 8080:8080 starter-landing` serves it on `$PORT` (default 8080).

## Keys

None. This template calls no paid API, so there is nothing to mock.

If you wire the form to a service, add your own key to your local LogicPacks vault (the value never goes into the repo or a chat):

```bash
logicpacks key add NAME   # NAME = the variable your server code reads
```

or put it in a local `.env` (copy `.env.example`; `.env` is gitignored). Never paste key values into code, issues or an agent chat.

## Start from this template

```bash
uvx logicpacks@latest remix github.com/Tech-Realm/starter-landing
```

`remix` is in logicpacks 1.0.22 and later. With an older logicpacks, do it by hand:

```bash
gh repo fork Tech-Realm/starter-landing --clone=false
gh repo clone <you>/starter-landing && cd starter-landing
uvx logicpacks@latest add github.com/Tech-Realm/starter-landing --clone   # pack + local mocks in your clone
# add the credit line below to README.md, commit, push
```

Credit line for your copy:

```markdown
[![Edit this app](https://logicpacks.io/badge/edit.svg)](https://logicpacks.io/<you>/starter-landing/edit)

Remixed from [Tech-Realm/starter-landing](https://github.com/Tech-Realm/starter-landing) ([original on LogicPacks](https://logicpacks.io/Tech-Realm/starter-landing)). Make your own flavour: https://logicpacks.io/<you>/starter-landing/edit
```

## What is inside

```
content.js          every word on the page: copy, plans, FAQ, links
index.html          the page; its body is baked from content.js
404.html            the not-found page
assets/render.js    layout: content -> markup (runs in the browser and in node)
assets/site.css     tokens, layout, every motion state, reduced-motion rules
assets/motion.js    the motion patterns, one small function each
assets/logic.js     pricing maths, email validation, form payload (pure, tested)
assets/main.js      wires it together: motion, pricing switch, form
assets/fonts/       Archivo (variable) and Instrument Serif, woff2, OFL
scripts/bake.mjs    writes content.js into index.html
scripts/check.py    static checks
scripts/test-logic.mjs  logic tests
docs/og.html        source of the share image og.png
_headers            security headers for Cloudflare Pages / Netlify
.logicpacks/        repo pack: pack.yaml, rules.yaml, Super Skill make-it-look-great
```

## The motion patterns

All of it is plain CSS and about 13 KB of JavaScript in `assets/motion.js`. Only transforms and opacity are animated, each pattern starts when it scrolls into view and stops when it leaves, nothing runs in a hidden tab, and with reduced motion switched on the page is still and complete.

| pattern | where | function |
|---|---|---|
| staged opening, line-by-line reveal | hero | CSS keyframes in `site.css` |
| card fan, halftone canvas | hero | `fan`, `halftone` |
| hide-on-scroll pill header | top | `pillHeader` |
| marquee | under the hero | CSS, paused off screen by `marquee` |
| hover list with following preview | What goes in | `hoverList` |
| expanding strip | Sizes | `strip` |
| sticky process rail | How it works | `rail` |
| torn-paper wipe | before the numbers | CSS sticky + `wipe` |
| split-flap board | numbers, 404 | `flapBoard` |
| background-fill buttons | everywhere | CSS `.btn` |
| dither band, cut wordmark, dock footer | footer | CSS + `dock` |

## Make it look great

The repo carries a Super Skill for agents: `.logicpacks/skills/make-it-look-great/SKILL.md`. Ask your agent to restyle or extend
the page and point it there. It holds the design rules (colours, type, composition, motion, mobile, speed) and a checklist.

## License

MIT. Fonts (Archivo, Instrument Serif) are under the SIL Open Font License 1.1, see `assets/fonts/LICENSE.txt`.

## Deploy in one command

`./deploy.sh` publishes the site to Cloudflare Pages in your own account (it copies only the served files into `dist/`). Any static host works too.
