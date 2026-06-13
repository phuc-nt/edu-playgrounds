# Nhật ký phát triển / Development Log — Edu Playgrounds

Mỗi app có nhật ký riêng (thời gian, quyết định kiến trúc, lỗi, ước lượng token).
Each app keeps its own dev log. File này là mục lục + tổng kết tích lũy toàn repo.

## 📒 Mục lục nhật ký

| App | DEVLOG | Thời gian build | Token output (ước lượng) |
|---|---|---|---|
| 🪐 solar-system (v1 + v2) | [apps/solar-system/DEVLOG.md](apps/solar-system/DEVLOG.md) | ~22 phút | ~37.300 |
| 🌗 earth-moon-sun | [apps/earth-moon-sun/DEVLOG.md](apps/earth-moon-sun/DEVLOG.md) | ~7 ph 07 s ¹ | ~8.600 |
| ⭐ star-life | [apps/star-life/DEVLOG.md](apps/star-life/DEVLOG.md) | ~25 phút | ~11.000 |
| 🌌 night-sky | [apps/night-sky/DEVLOG.md](apps/night-sky/DEVLOG.md) | ~30 phút | ~13.000 |

¹ gồm cả việc tạo `packages/shared` và copy texture.

> **2026-06-11 — gỡ 4 app nông.** water-cycle, refraction, food-chain và
> plate-tectonics đã bị xoá khỏi repo. Chúng chạy được nhưng quá sơ sài về cả
> UI/UX lẫn nội dung so với solar-system và earth-moon-sun. Quyết định: thà có ít
> app **chiều sâu** (3D, số liệu thật, nhiều chế độ, ánh sáng/animation thật) còn
> hơn nhiều app nông. Phần "đợt build 5 app" bên dưới giữ lại làm tư liệu lịch sử.

## 🚀 Đợt build 5 app (2026-06-11)

Một phiên liên tục **06:24:57 → 06:52:52 (~28 phút)** cho toàn bộ 5 app mới:
code + unit test + build từng app, cập nhật hub + README, rồi vòng kiểm chứng cuối
(95 unit test, build sạch, 43 check E2E solar-system cũ + 33 check E2E mới cho 5 app).
Viết 6 file DEVLOG và deploy nằm ngoài mốc trên (~10 phút thêm).

Nhịp build mỗi app ổn định nhờ khuôn chung: `vite.config` chuẩn (`base: '/<app>/'`,
outDir `dist/<app>`), i18n factory từ `@edu-playgrounds/shared`, topbar/hint/info-panel
cùng cấu trúc, logic thuần tách khỏi DOM để unit test không cần browser.

| Hạng mục đợt này | Giá trị |
|---|---|
| Thời gian (code → toàn bộ test pass) | ~28 phút |
| Token output (5 app + shared + hub/docs/E2E script) | ~39.000 |
| Token output kể cả 6 file DEVLOG | ~45.000 |
| Unit test mới | 60 (13+10+13+13+11) |
| E2E check mới | 33 (combined smoke, 5 app) |
| Code nguồn mới | ~127 kB (7 file/app) |
| Lỗi phải sửa | 1 (kỳ vọng test Snell dùng n=1.33 thay vì 1.333) |

## 📊 Tổng tích lũy toàn repo

| | solar-system (v1+v2) | đợt 5 app | **Tổng** |
|---|---|---|---|
| Thời gian thực | ~22 phút | ~38 phút (28 build + 10 docs/deploy) | **~60 phút** |
| Token output | ~37.300 | ~45.000 | **~82.000** |
| Apps | 1 (2 phiên bản) | 5 | **6** |
| Unit tests | 35 | 60 | **95** |
| E2E checks | 43 | 33 | **76** |
| Code nguồn | ~76 kB | ~127 kB + shared 2 kB | **~205 kB** |

(Tất cả số token là **ước lượng** từ kích thước artifact, quy tắc ~3.5 ký tự/token cho
code, ~2.5 cho tiếng Việt có dấu — Claude không đọc được số token chính xác từ trong phiên.)

## 🧠 Bài học xuyên suốt

1. **Khuôn trả lãi kép:** app 1 mất ~7 phút (kèm dựng shared package), các app sau chỉ
   ~3–5 phút. Đầu tư vào scaffold + helper chung ở app đầu là khoản rẻ nhất của cả đợt.
2. **Logic thuần tách khỏi DOM = test rẻ:** 60 unit test mới viết xong chạy ngay,
   4/5 app pass từ lần chạy đầu tiên. Lỗi duy nhất nằm ở *kỳ vọng của test*, không
   phải ở app — lặp lại đúng bài học từ solar-system.
3. **RNG seeded cho mô phỏng ngẫu nhiên** (food-chain): không có nó thì "hệ sinh thái
   sống sót 60s" là test flaky; có nó thì là khẳng định chắc chắn.
4. **Giáo dục = chống ngộ nhận, không chỉ mô tả:** mỗi app cài thẳng vào i18n phần
   "Vì sao?" nhắm vào hiểu lầm phổ biến (mùa không do khoảng cách, pha trăng không do
   bóng Trái Đất, động đất là ứng suất tích–giải phóng…).
5. **E2E heuristic kích thước screenshot** (PNG vùng có nội dung nén lớn hơn hẳn vùng
   trống) tái dùng được cho mọi app canvas/WebGL — một mẹo, năm app hưởng.
