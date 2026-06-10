# 🪐 Hệ Mặt Trời / Solar System

> Part of [edu-playgrounds](https://github.com/phuc-nt/edu-playgrounds) — a collection of
> interactive, bilingual (VI/EN) simulations for curious learners.

Mô phỏng hệ mặt trời 3D tương tác, song ngữ Việt–Anh — **2 phiên bản để so sánh**.  
An interactive 3D solar system simulation, bilingual Vietnamese–English — **2 versions to compare**.

![Three.js](https://img.shields.io/badge/Three.js-r166-blue)
![Vite](https://img.shields.io/badge/Vite-5-purple)
![Tests](https://img.shields.io/badge/tests-35%20unit%20%2B%2043%20E2E-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

## 🌐 Live demo

**https://solar-system-4vw.pages.dev** (Cloudflare Pages)

| | 🌌 Bản 1 — Cổ điển `/v1` | 🚀 Bản 2 — Sống động `/v2` |
|---|---|---|
| Đồ hoạ / Graphics | Màu phẳng, gọn nhẹ | Texture NASA 2K, bloom, mây Trái Đất, vành đai Sao Thổ, Mặt Trăng, vành đai tiểu hành tinh, nền Ngân Hà |
| Tương tác / Interactions | Chọn hành tinh, info panel, tốc độ, quỹ đạo/nhãn | Tất cả v1 + 🚀 tour du hành, 🧠 đố vui, ⚖️ cân vũ trụ, 💡 fun facts |
| Đối tượng / Audience | Xem nhanh / quick overview | Học sinh tiểu học / elementary students |

## Tính năng / Features

- 🌍 Chu kỳ quỹ đạo và tự quay theo số liệu thật — Sao Kim & Thiên Vương quay nghịch chiều đúng vật lý
- 🖱️ Nhấp hành tinh (trong cảnh 3D hoặc danh sách) → camera bám theo + bảng thông tin
- 🇻🇳🇬🇧 Đổi ngôn ngữ tức thì ở mọi trạng thái, kể cả giữa quiz hay tour đang chạy
- ⏱️ Thanh tốc độ thang mũ 0.5–500 ngày/giây, tạm dừng, bật/tắt quỹ đạo và nhãn
- **(v2)** 🚀 Tour du hành 9 điểm — narration viết giọng kể chuyện cho trẻ em
- **(v2)** 🧠 Đố vui 10 câu trắc nghiệm song ngữ, phản hồi tức thì, huy chương kết quả
- **(v2)** ⚖️ Cân nặng vũ trụ — nhập cân nặng, thấy mình nặng bao nhiêu trên từng thiên thể
- **(v2)** 💡 "Bạn có biết?" — fun fact viết kiểu trẻ em cho mỗi hành tinh

## Chạy / Run

```bash
npm install
npm run dev        # http://localhost:5173
```

## Test

```bash
npm test                          # 35 unit tests (Vitest)
npm run build && npm run preview & # serve dist :4173
node tests/e2e-smoke.mjs          # 16 E2E checks — v1
node tests/e2e-v2.mjs             # 27 E2E checks — v2 (macOS + Chrome)
```

## Stack

Vite (multi-page) · Three.js (OrbitControls, CSS2DRenderer, UnrealBloomPass) · Vitest · puppeteer-core  
Textures: [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0, NASA data)

v2 **kế thừa** v1 qua ES import / spread / `@import` — không copy code. Xem [DEVLOG.md](DEVLOG.md) và [CONTRIBUTING.md](CONTRIBUTING.md).
