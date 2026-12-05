# starter-landing

[![Edit this app](https://logicpacks.io/badge/edit.svg)](https://logicpacks.io/Tech-Realm/starter-landing/edit)

A fast static landing page with a dot-field hero, a product preview built in HTML, features, FAQ and a waitlist form. Plain HTML, CSS and a few lines of JavaScript: no framework, no build step.

![starter-landing screenshot](docs/screenshot.png)

Open as a pack: https://logicpacks.io/Tech-Realm/starter-landing

## Run it (one command, no keys)

```bash
./dev.sh
```

Then open http://127.0.0.1:5173. `npm run dev` does the same. It needs only `python3` (or Node for `npx serve`). Set `PORT` to change the port.

To deploy, upload the folder as is to any static host (GitHub Pages, Cloudflare Pages, Netlify, an S3 bucket). There is nothing to build.

## Keys

None. This template calls no paid API, so there is nothing to mock.

The waitlist form saves the address in the browser only (`assets/main.js`, `submitSignup`). When you wire it to a real service (Resend, a form backend, your own API), keep the key on a server, never in this static page, and list its NAME in `.env.example`. Example for a key named `RESEND_API_KEY`:

To go live, add your own key to your local LogicPacks vault (the value never goes into the repo or a chat):

```bash
logicpacks key add RESEND_API_KEY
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
index.html          the page (hero, product preview, features, steps, quote, FAQ, waitlist)
assets/nova.css     colour tokens, fonts, buttons, cards, entrance motion
assets/site.css     landing layout, mobile breakpoints
assets/dotfield.js  the hero canvas (dot matrix with slow wave lines)
assets/main.js      mounts the field, scroll reveals, waitlist form
assets/fonts/       Fraunces, Geist, Geist Mono (woff2, OFL)
.logicpacks/        repo pack: pack.yaml, rules.yaml, Super Skill make-it-look-great
```

## Make it look great

The repo carries a Super Skill for agents: `.logicpacks/skills/make-it-look-great/SKILL.md`. Ask your agent to restyle or extend
the app and point it there. It holds the design rules (colours, type, motion, mobile, speed) and a checklist.

## License

MIT. Fonts (Fraunces, Geist, Geist Mono) are under the SIL Open Font License 1.1, see `assets/fonts/LICENSE.txt`.
