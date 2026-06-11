# 🎓 Edu Playgrounds

Bộ sưu tập mô phỏng tương tác **song ngữ Việt–Anh** giúp học sinh tiểu học và trung học khám phá thế giới.
A collection of **bilingual (VI/EN)** interactive simulations for curious elementary & middle-school learners.

![Vite](https://img.shields.io/badge/Vite-5-purple)
![Three.js](https://img.shields.io/badge/Three.js-r166-blue)
![License](https://img.shields.io/badge/license-MIT-blue)

## 🌐 Live

**https://solar-system-4vw.pages.dev** (Cloudflare Pages)

## 📦 Apps

| App | Mô tả / Description | Live |
|---|---|---|
| 🪐 [solar-system](apps/solar-system/) | Hệ Mặt Trời 3D — 2 phiên bản để so sánh: v1 cổ điển gọn nhẹ, v2 texture NASA + tour, đố vui, cân vũ trụ / 3D solar system — classic v1 vs. vivid educational v2 | [v1](https://solar-system-4vw.pages.dev/solar-system/v1) · [v2](https://solar-system-4vw.pages.dev/solar-system/v2) |
| 🌗 [earth-moon-sun](apps/earth-moon-sun/) | Vì sao có bốn mùa, pha Mặt Trăng, ngày–đêm (3D) / Why seasons, moon phases & day–night happen (3D) | [open](https://solar-system-4vw.pages.dev/earth-moon-sun/) |
| 💧 [water-cycle](apps/water-cycle/) | Vòng tuần hoàn nước: bốc hơi → mây → mưa → sông → biển / The water cycle, drop by drop | [open](https://solar-system-4vw.pages.dev/water-cycle/) |
| 🌈 [refraction](apps/refraction/) | Khúc xạ ánh sáng, lăng kính tách màu, cầu vồng / Refraction, prism dispersion & rainbows | [open](https://solar-system-4vw.pages.dev/refraction/) |
| 🦊 [food-chain](apps/food-chain/) | Hệ sinh thái cỏ–thỏ–cáo sống động / A living grass–rabbit–fox ecosystem | [open](https://solar-system-4vw.pages.dev/food-chain/) |
| 🌋 [plate-tectonics](apps/plate-tectonics/) | Mảng kiến tạo: tách giãn, va chạm, động đất / Plates spreading, colliding & quaking | [open](https://solar-system-4vw.pages.dev/plate-tectonics/) |

## 🧭 Định hướng / Vision

Mỗi app là một "sân chơi" nhỏ, tự chứa, theo cùng nguyên tắc:

- **Song ngữ là tính năng cốt lõi** — đổi VI ⇄ EN tức thì ở mọi trạng thái
- **Tương tác trước, lý thuyết sau** — học sinh nghịch, quan sát, rồi mới đọc giải thích
- **Số liệu thật** — chu kỳ quỹ đạo, trọng lực, kích thước theo dữ liệu khoa học
- **Không backend, không tracking** — static site, chạy được offline sau lần tải đầu

Chủ đề tiếp theo: vật lý nhân–quả (ném xiên, con lắc), sinh học (tế bào), toán trực quan,
hệ phức (Game of Life, boids), âm thanh & sóng.

## 🚀 Chạy / Run

```bash
npm install
npm run dev        # solar-system @ http://localhost:5173
npm test           # all unit tests
npm run build      # build all apps → dist/
```

## 🗂 Cấu trúc / Structure

```
edu-playgrounds/
├── index.html            # Hub landing page (app picker)
├── _redirects            # Cloudflare Pages redirects (old URLs → new)
├── packages/
│   └── shared/           # @edu-playgrounds/shared — i18n factory, lang switch, test helpers
├── apps/                 # one npm workspace per app
│   ├── solar-system/     # v1.html + v2.html, src/ src2/ tests/ public/
│   ├── earth-moon-sun/   # Three.js, 3 modes: seasons / phases / day-night
│   ├── water-cycle/      # 2D canvas particle sim
│   ├── refraction/       # 2D ray tracing: Snell, prism, rainbow
│   ├── food-chain/       # agent-based predator–prey sim
│   └── plate-tectonics/  # stick-slip quake model + 3 boundary types
└── dist/                 # build output: hub + one folder per app
```

Mỗi app là một npm workspace độc lập, build vào `dist/<app-name>/` với `base: '/<app-name>/'`.

## 📚 Docs

- [DEVLOG.md](DEVLOG.md) — nhật ký phát triển: thời gian, token, bài học / dev diary with time & token analysis
- [CONTRIBUTING.md](CONTRIBUTING.md) — cấu trúc, kiến trúc kế thừa v1→v2, cách thêm app mới
- [CHANGELOG.md](CHANGELOG.md)

## 📄 License

MIT — textures: [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0, NASA data). See [LICENSE](LICENSE).
