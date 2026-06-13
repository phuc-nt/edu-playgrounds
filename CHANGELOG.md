# Changelog

All notable changes to this project will be documented in this file.
Format loosely follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [4.1.0] — 2026-06-11

### Added
- **New app: 🌌 night-sky — real night sky & constellations** (Three.js, 3
  modes, 15 unit tests). 2,074 real stars from the HYG catalog (mag ≤ 5.2 plus
  every star a constellation line needs), rendered as a magnitude-sized,
  color-index-colored Points cloud on the celestial sphere:
  - *Sky from a place*: pick a city (or the equator / North Pole) and drag the
    hour — stars below the horizon dim out, the visible-star count and the
    brightest star up now update live; full equatorial→horizontal coordinate
    math (sidereal time, hour angle) as pure, tested functions
  - *Celestial sphere*: the whole sky as one labelled ball you can spin, with
    named bright stars (Sirius, Vega, Betelgeuse…) and constellation figures
  - *Famous constellations*: a tappable list of 16 well-known constellations
    (Orion, Big Dipper, Scorpius, Southern Cross…) with bilingual cultural
    names; selecting one flies the camera to it and highlights its figure
  - Anti-misconception hooks: it's the Earth turning, not the sky; a
    constellation is a line-of-sight illusion — those stars aren't neighbors
  - Ships a trimmed ~80 KB star bundle + constellation lines (HYG CC BY-SA,
    Stellarium western sky culture)
- Dedicated night-sky E2E suite (`tests/e2e-night-sky.mjs`, 13 checks)

## [4.0.0] — 2026-06-11

### Added
- **New app: ⭐ star-life — stellar life cycle** (Three.js, 3 modes, 19 unit
  tests). A glowing 3D star you drive by mass, with real astrophysics:
  - *Explore by mass*: drag the mass slider and watch spectral class, surface
    temperature (blackbody color), luminosity, radius and lifetime update from
    textbook scaling laws (L ∝ M³·⁵, t ∝ M⁻²·⁵), plus the supernova / white
    dwarf / neutron star / black hole fate
  - *A star's life*: scrub one star through nebula → protostar → main sequence
    → red giant → remnant, the 3D star swelling and changing color (cool red
    giant, copper accretion-disk black hole) along the way
  - *HR diagram*: a live Hertzsprung–Russell chart with the main-sequence band
    and real reference stars (Sun, Sirius, Betelgeuse, Rigel, Proxima); your
    star is marked as it moves
  - Anti-misconception hooks: stars aren't eternal and don't "burn" like fire;
    massive stars die *young*, not old
- Dedicated star-life E2E suite (`tests/e2e-star-life.mjs`, 13 checks)

### Removed
- **Four shallow apps** (water-cycle, refraction, food-chain, plate-tectonics)
  and the combined `e2e-apps` smoke suite. They worked but were too thin in
  UI/UX and content next to solar-system and earth-moon-sun; the project now
  favors fewer, deeper simulations (3D, real data, multiple modes, realistic
  light/animation)

## [3.2.0] — 2026-06-11

### Added
- **earth-moon-sun: realistic eclipse light + cinematic animation**
  - Continuous light curves replace the on/off eclipse state: true disc-overlap
    (lens formula) obscuration for solar eclipses, umbra-immersion depth for
    lunar ones — both pure functions with unit tests
  - The whole 3D scene dims with sun coverage (point + ambient light driven by
    the obscuration curve); the Moon tints smoothly white → copper-red as it
    sinks into the umbra; the shadow patch on Earth is now a soft gradient that
    grows and deepens with coverage
  - "View from Earth" inset: the Moon's disc sliding across the Sun at its true
    angular offset, sky that only darkens near totality and a corona that
    flares at 100%; on the lunar side, Earth's umbra creeping across the Moon
    with the blood-moon color blend, plus a live "% covered" readout
  - Preset buttons now play a ~6-12 s slow-motion sweep into maximum eclipse
    (speed eases 0.55 → 0.12 days/s as the discs touch), cancelled by any
    manual input; partial percentages tick up in the info panel and banners
    appear only at ≥99%
  - Eclipse E2E rewritten for the animated flow (9 checks, banner waits)

## [3.1.0] — 2026-06-11

### Added
- **earth-moon-sun: Eclipses mode** — Earth's umbra cone, the Moon's shadow
  cone (visibly hitting or missing Earth), dark patch on Earth during a solar
  eclipse, blood-red Moon during a lunar one; preset buttons for each eclipse
  and a tilted-orbit toggle that shows why eclipses don't happen every month
  (real 5.14° inclination verified at true proportions in unit tests; display
  tilt exaggerated for the compressed scene scale)
- Dedicated eclipse E2E suite (`tests/e2e-eclipse.mjs`, 4 checks)

### Fixed
- **earth-moon-sun: Vietnam pin landed in Africa** — `latLonToVector` used a
  "lon 0 faces +Z" convention while Three.js maps equirectangular textures
  with Greenwich at +X and east toward −Z; rewrote the mapping and the
  day-night spin formula to match, with per-axis regression tests

## [3.0.0] — 2026-06-11

### Added
- **Five new bilingual apps**, one npm workspace each, all built on the shared
  scaffold (topbar / mode tabs / hint / info panel / VI⇄EN switch):
  - 🌗 **earth-moon-sun** — why we have seasons (fixed axial tilt in world space),
    the 8 moon phases (two-ellipse inset rendering) and day–night, in Three.js
    with real textures; 3 modes, 13 unit tests
  - 💧 **water-cycle** — 150-drop particle state machine
    (ocean → vapor → cloud → rain → river → ocean) over a pure-function terrain;
    heat and wind sliders show cause and effect; 10 unit tests
  - 🌈 **refraction** — real geometric optics: Snell's law, total internal
    reflection, Cauchy dispersion; prism splits white light into 7 colors,
    rainbow mode reproduces the textbook 42°/40.5° red/violet angles; 13 unit tests
  - 🦊 **food-chain** — agent-based grass–rabbit–fox ecosystem with seeded RNG,
    population chart, and a "what if the foxes disappear?" scenario; 13 unit tests
  - 🌋 **plate-tectonics** — divergent (seafloor spreading with magnetic stripes),
    convergent (subduction, volcano), transform (stick-slip earthquakes with a
    bending road as strain gauge); 11 unit tests
- `packages/shared` (`@edu-playgrounds/shared`): i18n factory, language-switch
  wiring, and test helpers reused by every app
- Combined E2E smoke suite for the five new apps (33 checks: canvas renders,
  VI⇄EN switch, mode tabs, zero console errors)
- Hub landing page now lists all six apps; per-app DEVLOG.md files plus a root
  DEVLOG index with cumulative time/token totals

## [2.0.0] — 2026-06-10

### Added
- **Version 2** (`/v2`): full visual overhaul with real NASA-sourced 2K textures
  for all planets, the Moon, and the Milky Way background
- Bloom post-processing (UnrealBloomPass + ACES tone mapping) — Sun glows
- Earth rendered in three layers: surface texture, animated cloud layer,
  atmosphere rim
- Saturn ring geometry with real ring texture and corrected UV mapping
- The Moon orbiting Earth with tidally-locked rotation (27.3-day period),
  selectable and shown in the planet list
- Asteroid belt between Mars and Jupiter (650-rock InstancedMesh, 1 draw call)
- **Guided tour**: 9-stop narrated journey from the Sun to Neptune, written for
  elementary-school children; progress dots, camera follows each body
- **Quiz**: 10 bilingual multiple-choice questions with instant colour feedback,
  running score, and medal-based result screen (🏆🥇🥈🎖️)
- **Space weight calculator**: enter your weight and see it on every body in the
  solar system (Moon → Sun), teaches surface gravity intuitively
- **"Did you know?"** fun fact for every body in the info panel, written in
  child-friendly language with everyday comparisons
- Version picker landing page at `/`
- Multi-page Vite build (`index`, `v1`, `v2`)
- 15 new unit tests (texture files on disk, quiz structure, gravity math, i18n)
- 27 E2E checks for v2 (full quiz flow, tour navigation, language switch mid-activity)

### Changed
- v2 inherits v1 via ES import / object spread / CSS `@import` — no data duplication
- Deployed to Cloudflare Pages

## [1.0.0] — 2026-06-10

### Added
- 3D solar system simulation: Sun + 8 planets with real orbital and rotation
  periods (Venus and Uranus retrograde)
- Click a body (in scene or sidebar list) for camera follow + bilingual info panel
- Exponential speed slider (0.5–500 simulated days/second), pause, orbit and
  label toggles
- Bilingual UI (Vietnamese / English) with instant full-page language switch,
  including any open info panel
- 20 unit tests (orbital math, data integrity, i18n runtime)
- 16 E2E checks (headless Chrome via puppeteer-core)
