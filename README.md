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
| 🌗 earth-moon-sun | Ngày–đêm, bốn mùa, pha Mặt Trăng / Day–night, seasons, moon phases | _coming soon_ |

## 🧭 Định hướng / Vision

Mỗi app là một "sân chơi" nhỏ, tự chứa, theo cùng nguyên tắc:

- **Song ngữ là tính năng cốt lõi** — đổi VI ⇄ EN tức thì ở mọi trạng thái
- **Tương tác trước, lý thuyết sau** — học sinh nghịch, quan sát, rồi mới đọc giải thích
- **Số liệu thật** — chu kỳ quỹ đạo, trọng lực, kích thước theo dữ liệu khoa học
- **Không backend, không tracking** — static site, chạy được offline sau lần tải đầu

Chủ đề dự kiến: vật lý nhân–quả (ném xiên, con lắc, khúc xạ), sinh học (tế bào, chuỗi thức ăn),
Trái Đất & vũ trụ (vòng tuần hoàn nước, các mùa), toán trực quan, hệ phức (Game of Life, boids).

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
├── apps/
│   └── solar-system/     # npm workspace @edu-playgrounds/solar-system
│       ├── v1.html  v2.html
│       ├── src/  src2/  tests/  public/
│       └── vite.config.js   # base /solar-system/, outDir ../../dist/solar-system
└── dist/                 # build output: hub + one folder per app
```

Mỗi app là một npm workspace độc lập, build vào `dist/<app-name>/` với `base: '/<app-name>/'`.

## 📚 Docs

- [DEVLOG.md](DEVLOG.md) — nhật ký phát triển: thời gian, token, bài học / dev diary with time & token analysis
- [CONTRIBUTING.md](CONTRIBUTING.md) — cấu trúc, kiến trúc kế thừa v1→v2, cách thêm app mới
- [CHANGELOG.md](CHANGELOG.md)

## 📄 License

MIT — textures: [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0, NASA data). See [LICENSE](LICENSE).
