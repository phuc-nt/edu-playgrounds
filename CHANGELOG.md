# Changelog

All notable changes to this project will be documented in this file.
Format loosely follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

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
