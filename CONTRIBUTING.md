# Contributing

Contributions are welcome — bug fixes, new features, translations, or texture improvements.

## Getting started

```bash
git clone <repo-url>
cd solar-system
npm install
npm run dev       # http://localhost:5173
```

## Project structure

```
solar-system/
├── index.html          # Version picker landing page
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
└── vite.config.js      # Multi-page build: index, v1, v2
```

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
npm test                        # 35 unit tests (Vitest)
npm run build
npm run preview &               # starts :4173
node tests/e2e-smoke.mjs        # 16 E2E checks — v1 (macOS + Chrome required)
node tests/e2e-v2.mjs           # 27 E2E checks — v2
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
