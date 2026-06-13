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
| 🌗 [earth-moon-sun](apps/earth-moon-sun/) | Bốn mùa, pha Mặt Trăng, ngày–đêm và nhật–nguyệt thực với ánh sáng thật (3D) / Seasons, moon phases, day–night & realistic eclipses (3D) | [open](https://solar-system-4vw.pages.dev/earth-moon-sun/) |
| ⭐ [star-life](apps/star-life/) | Vòng đời ngôi sao theo khối lượng + biểu đồ HR (3D) / Stellar life cycle driven by mass + HR diagram (3D) | [open](https://solar-system-4vw.pages.dev/star-life/) |
| 🌌 [night-sky](apps/night-sky/) | Bầu trời sao thật (HYG) từ mọi vĩ độ/giờ + 16 chòm sao (3D) / Real night sky (HYG) from any latitude/time + 16 constellations (3D) | [open](https://solar-system-4vw.pages.dev/night-sky/) |

## 🧭 Định hướng / Vision

Mỗi app là một "sân chơi" nhỏ, tự chứa, theo cùng nguyên tắc:

- **Song ngữ là tính năng cốt lõi** — đổi VI ⇄ EN tức thì ở mọi trạng thái
- **Tương tác trước, lý thuyết sau** — học sinh nghịch, quan sát, rồi mới đọc giải thích
- **Số liệu thật** — chu kỳ quỹ đạo, trọng lực, kích thước theo dữ liệu khoa học
- **Không backend, không tracking** — static site, chạy được offline sau lần tải đầu

Định hướng: tập trung vào các mô phỏng **thiên văn & vật lý chiều sâu** (3D, số liệu thật,
nhiều chế độ) thay vì nhiều app nông — cùng tầm với solar-system và earth-moon-sun.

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
│   ├── earth-moon-sun/   # Three.js, 4 modes: seasons / phases / day-night / eclipses
│   ├── star-life/        # Three.js, 3 modes: explore-by-mass / star's life / HR diagram
│   └── night-sky/        # Three.js star cloud; real HYG catalog + constellation lines
└── dist/                 # build output: hub + one folder per app
```

Mỗi app là một npm workspace độc lập, build vào `dist/<app-name>/` với `base: '/<app-name>/'`.

## 📚 Docs

- [DEVLOG.md](DEVLOG.md) — nhật ký phát triển: thời gian, token, bài học / dev diary with time & token analysis
- [CONTRIBUTING.md](CONTRIBUTING.md) — cấu trúc, kiến trúc kế thừa v1→v2, cách thêm app mới
- [CHANGELOG.md](CHANGELOG.md)

## 📄 License

MIT — textures: [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0, NASA data). See [LICENSE](LICENSE).

Star data: night-sky ships a trimmed subset of the [HYG database](https://codeberg.org/astronexus/hyg) (CC BY-SA 4.0) and constellation lines derived from [Stellarium](https://github.com/Stellarium/stellarium-skycultures) western sky culture.
