# 🪐 Hệ Mặt Trời / Solar System

> Part of [edu-playgrounds](../../README.md)

Mô phỏng hệ mặt trời 3D tương tác, song ngữ Việt–Anh — 2 phiên bản để so sánh.  
An interactive 3D solar system simulation, bilingual VI/EN — 2 versions to compare.

## Live demo

**https://solar-system-4vw.pages.dev**

| | 🌌 v1 — Classic | 🚀 v2 — Vivid |
|---|---|---|
| Graphics | Flat colors, lightweight | NASA 2K textures, bloom, Earth clouds, Saturn rings, Moon, asteroid belt, Milky Way |
| Interactions | Planet picker, info panel, speed, orbit/label toggles | All of v1 + guided tour, quiz, space weight, fun facts |
| Audience | Quick overview | Elementary students |

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 35 unit tests
```

## Stack

Vite · Three.js · Vitest · puppeteer-core  
Textures: [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0, NASA data)

See [DEVLOG.md](../../DEVLOG.md) and [CONTRIBUTING.md](../../CONTRIBUTING.md).
