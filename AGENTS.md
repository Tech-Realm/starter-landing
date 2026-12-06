# AGENTS.md

Static landing page for a made-up product (Offcut). No framework, no build step, no dependencies. Keep it that way unless the owner asks.

- Copy, plans, FAQ and links: `content.js` only. Then `npm run bake` (writes the copy into `index.html` for visitors without JavaScript).
- Layout (markup): `assets/render.js`. Look and motion states: `assets/site.css`. Motion patterns: `assets/motion.js`. Pricing and form rules: `assets/logic.js`.
- Never edit `index.html` between the `page:start` and `page:end` markers by hand; it is generated.
- The Content-Security-Policy allows only same-origin files. No inline scripts, no inline styles, no `style=""` attributes, nothing from another origin.

<!-- logicpacks:start -->
## LogicPacks: how to run and change this repo
Run on mocks (no keys, no account): `./dev.sh`. There are no paid APIs and no keys in this template.
Or: `uvx logicpacks@latest add github.com/Tech-Realm/starter-landing --clone`, then `./lp-mock.sh &` and `./lp-run.sh ./dev.sh`.
- Pack: `.logicpacks/pack.yaml`. Rules: `.logicpacks/rules.yaml`.
- Keys (names only): none.
- Keys rule: never paste or print key values, never commit `.env`. Add a real key with `logicpacks key add NAME`.
- Super Skill `make-it-look-great`: `.logicpacks/skills/make-it-look-great/SKILL.md` (read it before any UI change).
- Before you finish: serve it with `./dev.sh`, check 390 px and 1440 px wide, and run `npm test` (the `test` check in `.logicpacks/rules.yaml` must pass).
<!-- logicpacks:end -->
