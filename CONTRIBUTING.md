# Contributing

Contributions are welcome — bug fixes, new features, translations, or texture improvements.

## Getting started

```bash
git clone git@github.com:phuc-nt/edu-playgrounds.git
cd edu-playgrounds
npm install
npm run dev       # http://localhost:5173
```

## Project structure (monorepo)

The repo is an npm-workspaces monorepo. Each app lives in `apps/<name>/`, builds
with `base: '/<name>/'` into `dist/<name>/`, and the root `index.html` is the hub
page linking to all apps.

```
edu-playgrounds/
├── index.html              # Hub landing page (app picker)
├── _redirects              # Cloudflare Pages redirects (old URLs → new)
├── package.json            # workspaces: apps/* — root scripts fan out
└── apps/
    └── solar-system/
        ├── v1.html             # Version 1 entry point (classic)
        ├── v2.html             # Version 2 entry point (vivid + educational)
        ├── src/                # v1 source — shared by v2 via import
        │   ├── planets.js      # Planet data + orbital math (pure, no DOM)
        │   ├── i18n.js         # Bilingual dictionary + runtime helpers
        │   ├── main.js         # Three.js scene, controls, UI
        │   └── style.css
        ├── src2/               # v2 source — extends src/ without copying
        │   ├── data.js         # Extends planets.js: textures, gravity, quiz, tour, fun facts
        │   ├── i18n.js         # Extends i18n.js: 20 new strings for educational features
        │   ├── main.js         # Three.js scene with bloom, Moon, asteroids + activity UI
        │   └── style.css       # @imports src/style.css and adds new panels
        ├── public/textures/    # 2K planet textures (CC BY 4.0, Solar System Scope / NASA)
        ├── tests/              # Unit tests (Vitest) + E2E tests (puppeteer-core)
        └── vite.config.js      # base /solar-system/, multi-page build: v1, v2
```

## Adding a new app

1. Create `apps/<name>/` with its own `package.json` (`@edu-playgrounds/<name>`) and
   `vite.config.js` setting `base: '/<name>/'` and `outDir: '../../dist/<name>'`.
2. Add a card for it in the root `index.html` hub.
3. Keep it bilingual: every UI string needs both `vi` and `en` (see the i18n pattern
   in `apps/solar-system/src/i18n.js`).
4. `npm run build` at the root builds all workspaces and copies the hub into `dist/`.

## Architecture note: v2 extends v1, never copies

`src2/` imports from `src/` directly:

```js
// src2/data.js — merges new fields onto v1 planet objects
import { PLANETS } from '../src/planets.js';
export const PLANETS_V2 = PLANETS.map(p => ({ ...p, texture, gravity, funFact }));

// src2/i18n.js — spreads v1 strings and adds new keys
import { STRINGS as V1 } from '../src/i18n.js';
export const STRINGS = { en: { ...V1.en, quiz: '...', tour: '...' }, vi: { ... } };

// src2/style.css — @imports v1 and layers new rules on top
@import '../src/style.css';
```

This means a fix to `src/planets.js` automatically applies to v2.

## Running tests

```bash
npm test                        # 35 unit tests (Vitest), from repo root
npm run build
npm run preview &               # serves dist/ on :4173
node apps/solar-system/tests/e2e-smoke.mjs   # 16 E2E checks — v1 (macOS + Chrome required)
node apps/solar-system/tests/e2e-v2.mjs      # 27 E2E checks — v2
```

E2E tests require Google Chrome installed at the standard macOS path.
Unit tests run anywhere with Node.js ≥ 18.

## Adding a planet fact or quiz question

**Fact:** edit `src/planets.js` (affects both versions) or `src2/data.js` (v2 only).
Every fact key used in `body.facts` must have a matching translation in both
`STRINGS.en` and `STRINGS.vi` in `src/i18n.js`.

**Quiz question:** add an object to the `QUIZ` array in `src2/data.js`.
Required shape:
```js
{
  q:       { vi: '...', en: '...' },
  options: [ { vi: '...', en: '...' }, ... ],  // exactly 4
  answer:  0,   // index of correct option (0–3)
  explain: { vi: '...', en: '...' },
}
```
Run `npm test` — the test suite validates shape, bilingual completeness, and
answer-position distribution automatically.

## Commit style

```
type: short description in English

Types: feat, fix, refactor, test, docs, chore
```

Example: `feat: add Saturn moon Titan with orbit`

## Code style

- Vanilla JS (ES modules), no TypeScript, no framework
- No comments explaining *what* — only *why* when non-obvious
- CSS custom properties in `:root` for theming
- i18n: always add keys to **both** `en` and `vi` — the test suite enforces this
