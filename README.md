# 🪐 Hệ Mặt Trời / Solar System

Mô phỏng hệ mặt trời 3D tương tác, song ngữ Việt–Anh — **2 phiên bản để so sánh**.
An interactive 3D solar system simulation, bilingual Vietnamese–English — **2 versions to compare**.

![Three.js](https://img.shields.io/badge/Three.js-r166-blue) ![Vite](https://img.shields.io/badge/Vite-5-purple)

Trang chủ `/` cho chọn phiên bản / The landing page `/` lets you pick a version:

| | 🌌 Bản 1 — Cổ điển (`/v1.html`) | 🚀 Bản 2 — Sống động (`/v2.html`) |
|---|---|---|
| Đồ hoạ / Graphics | Màu phẳng, gọn nhẹ / flat colors, lightweight | Texture NASA 2K, bloom, mây Trái Đất, vành đai Sao Thổ thật, Mặt Trăng, vành đai tiểu hành tinh, nền Ngân Hà |
| Tương tác / Interactions | Chọn hành tinh, info panel, tốc độ, quỹ đạo/nhãn | Tất cả của v1 **+** 🚀 tour du hành 9 điểm, 🧠 đố vui 10 câu, ⚖️ cân nặng vũ trụ, 💡 "Bạn có biết?" |
| Đối tượng / Audience | Người xem nhanh / quick look | Học sinh tiểu học / elementary students |

## Tính năng chung / Shared features

- 🌍 Chu kỳ quỹ đạo và tự quay theo số liệu thật (Sao Kim & Thiên Vương quay nghịch) / Real orbital & rotation periods (Venus & Uranus retrograde)
- 🖱️ Nhấp hành tinh → camera bám theo + bảng thông tin / Click a planet → camera follow + info panel
- 🇻🇳🇬🇧 Đổi ngôn ngữ tức thì ở mọi trạng thái (kể cả giữa quiz/tour) / Instant language switch in any state
- ⏱️ Thanh tốc độ thang mũ 0.5–500 ngày/giây / Exponential speed slider

## 🌐 Live

**https://solar-system-4vw.pages.dev** (Cloudflare Pages — `/v1` và `/v2`)

## Chạy / Run

```bash
npm install
npm run dev        # http://localhost:5173 → chọn phiên bản / pick a version
```

## Test

```bash
npm test                                  # 35 unit tests (Vitest)
npm run build && npm run preview &        # serve dist on :4173
node tests/e2e-smoke.mjs                  # 16 E2E checks — v1
node tests/e2e-v2.mjs                     # 27 E2E checks — v2 (needs Chrome on macOS)
```

## Công nghệ / Stack

Vite (multi-page) · Three.js (OrbitControls, CSS2DRenderer, UnrealBloomPass) · Vitest · puppeteer-core
Texture: [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0, từ dữ liệu NASA)

v2 **kế thừa** v1 (import dữ liệu, spread i18n, @import CSS) thay vì copy — xem [DEVLOG.md](DEVLOG.md) cho nhật ký phát triển chi tiết (kiến trúc, lỗi, thời gian, token).
