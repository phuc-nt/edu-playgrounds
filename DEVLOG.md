# Nhật ký phát triển / Development Log

**Dự án:** Mô phỏng Hệ Mặt Trời tương tác, song ngữ Việt–Anh
**Developer:** AI-assisted (Claude via Claude Code)
**Ngày:** 2026-06-10

## Tổng quan thời gian

| Mốc | Thời điểm | Ghi chú |
|---|---|---|
| Bắt đầu | 20:38:19 | Ghi mốc, kiểm tra Node v25.6.1 / npm 11.9.0 |
| Hoàn thành code chính | ~20:42 | 5 file nguồn + 2 file unit test |
| Unit test pass (20/20) | 20:42:34 | Vitest, 462ms |
| Build production | ~20:42 | Vite, 401ms, bundle 499.6 kB (127.5 kB gzip) |
| Screenshot xác nhận đầu tiên | 20:43 | Chrome headless + SwiftShader |
| E2E pass toàn bộ (16/16) | ~20:45 | Sau 2 vòng sửa test + 1 fix app (favicon) |
| Kết thúc (trước khi viết log) | 20:45:57 | |

**Tổng thời gian thực tế: ~7 phút 38 giây** từ dòng lệnh đầu tiên đến khi toàn bộ test pass.

## Quyết định kiến trúc

1. **Vite + vanilla JS + Three.js** (không framework): app một màn hình, state đơn giản,
   một framework UI chỉ thêm chi phí. Three.js r166 cho 3D, OrbitControls cho điều khiển
   camera, CSS2DRenderer cho nhãn hành tinh (DOM overlay — dễ style, không tốn texture).
2. **Không tải texture từ mạng**: dùng màu phẳng + ánh sáng PointLight từ Mặt Trời.
   App chạy hoàn toàn offline, bundle gọn, không phụ thuộc CDN.
3. **Hai lớp tỷ lệ**: kích thước/khoảng cách hiển thị là "display units" được nén lại cho
   dễ nhìn (ghi rõ trong comment của `planets.js`), còn số liệu trong info panel là số thật.
   Mô phỏng đúng *tỷ lệ thời gian*: chu kỳ quỹ đạo và tự quay tính từ số liệu thật
   (rad/ngày mô phỏng), nên Sao Thủy quay quanh Mặt Trời nhanh gấp ~684 lần Sao Hải Vương — đúng vật lý.
4. **i18n tự viết (~80 dòng)** thay vì i18next: chỉ 2 ngôn ngữ, ~20 key. Cơ chế:
   dictionary `STRINGS`, attribute `data-i18n` cho UI tĩnh, hàm `localized()` cho dữ liệu
   song ngữ dạng `{en, vi}`, listener `onLangChange` để re-render phần động (nhãn 3D,
   danh sách hành tinh, info panel đang mở). `t()` **throw khi thiếu key** — fail fast
   thay vì hiển thị lỗi âm thầm.
5. **Tốc độ mô phỏng theo thang mũ** (`10^slider / 2`, 0.5 → 500 ngày/giây): thang tuyến tính
   không dùng được khi chu kỳ trải từ 88 ngày đến 165 năm.
6. **Phân biệt click và drag** bằng ngưỡng 5px giữa pointerdown/pointerup — không có nó,
   mỗi lần xoay camera thả chuột trúng hành tinh sẽ chọn nhầm.

## Chiến lược test (tự build tự test)

- **Unit (Vitest, 20 test):** tính toàn vẹn dữ liệu (8 hành tinh đúng thứ tự, mọi thiên thể
  đủ tên/mô tả 2 ngôn ngữ, mọi fact key có bản dịch ở cả en lẫn vi, Kim/Thiên Vương quay
  nghịch), toán quỹ đạo (đúng 1 vòng sau 1 chu kỳ, luôn nằm trên đường tròn), i18n runtime
  (đổi ngôn ngữ, listener, applyTranslations trên jsdom).
- **E2E (puppeteer-core + Chrome thật, 16 check):** render WebGL thật bằng SwiftShader,
  click chọn Trái Đất → panel mở đúng tiếng Việt, đổi EN → panel đang mở re-render sang
  tiếng Anh, đổi lại VI, pause đổi nhãn, ảnh chụp 2 thời điểm khác nhau → xác nhận animation
  chạy, toggle quỹ đạo/nhãn, reset view, và **0 lỗi console**.
- Chọn `puppeteer-core` (điều khiển Chrome có sẵn trên máy, +26 packages) thay vì Playwright
  (tải ~100MB browser) — đủ dùng và nhanh hơn nhiều cho smoke test.

## Lỗi gặp phải & cách sửa

| # | Lỗi | Nguyên nhân | Sửa |
|---|---|---|---|
| 1 | Check "WebGL has rendered content" fail dù màn hình hiển thị đúng | `gl.readPixels` ngoài render loop trả về buffer rỗng khi context không bật `preserveDrawingBuffer` | Đổi sang heuristic kích thước PNG: vùng 300×300 toàn đen nén còn <1 kB, có nội dung thì ~20 kB. Bài học: đừng nghi ngờ app trước khi nghi ngờ test |
| 2 | `posA.equals is not a function` | puppeteer-core bản mới trả `Uint8Array` thay vì `Buffer` từ `page.screenshot()` | `Buffer.compare(Buffer.from(a), Buffer.from(b))` |
| 3 | E2E fail "no console errors" vì 404 | Thiếu favicon | Favicon SVG emoji 🪐 inline data-URI — lỗi thật của app duy nhất mà E2E bắt được, unit test không thể phát hiện |

Đáng chú ý: **code app chỉ cần sửa đúng 1 lần** (favicon). 2/3 lỗi nằm ở chính test harness.

## Nhiễu môi trường

Hook của Vercel plugin tự kích hoạt 3 lần (khi ghi `package.json`, khi `npm run build`,
khi `vite preview`) yêu cầu chạy skill Next.js/bootstrap — không liên quan vì đây là app
Vite thuần, không deploy Vercel. Đã chủ động bỏ qua sau khi đánh giá; nếu làm theo sẽ
lạc đề sang scaffold Next.js.

## Token & chi phí (ước lượng)

Claude không đọc được số token chính xác của phiên từ bên trong, nên dưới đây là **ước lượng**
từ kích thước artifact (quy tắc ~3.5 ký tự/token cho code, ~2.5 cho tiếng Việt có dấu):

| Hạng mục | Kích thước | Ước lượng token output |
|---|---|---|
| Code nguồn (5 file: html, css, 3×js) | 27.2 kB | ~7.800 |
| Test (3 file) | 10.6 kB | ~3.000 |
| DEVLOG + README | ~11 kB | ~3.500 |
| Lời thoại, lệnh shell, sửa lỗi | — | ~1.500 |
| **Tổng output ước tính** | | **~16.000 tokens** |

Input tokens (system prompt ~15k, kết quả tool, 3 ảnh screenshot ~1.5k token/ảnh, hook
injections lặp lại) ước tính **~120–180k tokens tích lũy** qua ~25 lượt tool call — phần lớn
được prompt cache giảm chi phí vì các lượt cách nhau dưới 5 phút.

Quan sát về hiệu suất token:
- **Đắt nhất:** 3 ảnh screenshot đọc vào context (~4.5k input tokens) — nhưng đáng giá,
  vì xác nhận trực quan bắt được những thứ test DOM không thấy (bố cục, vành đai Sao Thổ, camera follow).
- **Lãng phí nhất:** hook injection của Vercel plugin lặp ~3 lần × ~700 tokens không liên quan.
- **Tiết kiệm tốt:** viết cả file một lần bằng Write (không Read lại sau khi ghi),
  unit test pass ngay lần đầu nên không tốn vòng lặp sửa.

## Cấu trúc cuối

```
solar-system/
├── index.html              # khung UI + data-i18n attributes
├── package.json
├── src/
│   ├── main.js   (11.2 kB) # scene Three.js, tương tác, UI wiring
│   ├── planets.js (7.4 kB) # dữ liệu song ngữ + toán quỹ đạo (pure, test được)
│   ├── i18n.js    (2.2 kB) # dictionary + cơ chế đổi ngôn ngữ
│   └── style.css  (4.6 kB)
└── tests/
    ├── planets.test.js     # 12 unit test (data + toán)
    ├── i18n.test.js        # 8 unit test (jsdom)
    └── e2e-smoke.mjs       # 16 check E2E (Chrome headless)
```

## Nếu làm tiếp

- ~~Texture hành tinh thật (NASA) + bản đồ normal/bump, tải lười~~ → đã làm ở v2
- Quỹ đạo elip (đúng định luật Kepler 1 & 2 thay vì tròn đều)
- ~~Mặt Trăng quanh Trái Đất, vành đai tiểu hành tinh (InstancedMesh)~~ → đã làm ở v2
- Chế độ "tỷ lệ thật" để cảm nhận khoảng cách khổng lồ
- Deploy (Vercel/GitHub Pages) — app là static site thuần nên trivial

---

# Phiên bản 2 — Đồ hoạ sống động + tương tác giáo dục

**Ngày:** 2026-06-10 (cùng ngày, phiên tiếp theo)
**Yêu cầu:** nâng cấp đồ hoạ, thêm tương tác giáo dục cho học sinh tiểu học,
giữ cả 2 bản để so sánh, tự build tự test, ghi nhật ký.

## Tổng quan thời gian (v2)

| Mốc | Thời điểm | Ghi chú |
|---|---|---|
| Bắt đầu | 20:51:56 | |
| Tái cấu trúc multi-page + tải 13 texture | ~20:53 | 6,4 MB texture, tải song song hết ~30 giây |
| Hoàn thành code v2 (5 file mới) | ~21:00 | data, i18n, main, style, v2.html |
| Unit test pass (35/35) | 21:01:15 | 15 test mới cho v2 |
| E2E lần 1 | ~21:03 | v1 16/16 pass; v2 25/27 — 2 fail do z-index |
| E2E lần 2 — pass toàn bộ (27/27) | ~21:05 | sau khi sửa 1 dòng CSS |
| Kết thúc (trước khi viết log) | 21:06:17 | |

**Tổng thời gian v2: ~14 phút 21 giây** — gấp đôi v1, tương xứng với khối lượng
(64 kB code mới so với 38 kB của toàn bộ v1).

## Chiến lược "2 bản để so sánh"

- **Multi-page Vite** trong cùng một dự án: `/` là trang chọn phiên bản, `/v1.html` giữ
  nguyên bản cũ (không sửa một dòng code logic nào), `/v2.html` là bản mới.
  Một server, một lần build, so sánh chỉ bằng một cú click.
- **v2 kế thừa v1 thật sự, không copy-paste:** `src2/data.js` import `PLANETS` từ
  `src/planets.js` rồi merge thêm trường mới (texture, gravity, emoji, funFact);
  `src2/i18n.js` spread dictionary của v1 rồi thêm ~20 key mới; `src2/style.css`
  `@import` style v1 rồi override. Sửa dữ liệu thiên văn ở v1 → v2 tự nhận.
  Toán quỹ đạo dùng chung 100% (re-export).

## Nâng cấp đồ hoạ (v2)

1. **Texture thật 2K** từ SolarSystemScope (CC BY 4.0, gốc NASA): 13 file / 6,4 MB,
   tải về `public/textures` lúc build-time — app vẫn chạy offline, không phụ thuộc CDN runtime.
   Có **fallback**: nếu texture lỗi, material tự quay về màu phẳng kiểu v1 (callback onError).
2. **Bloom post-processing** (UnrealBloomPass + ACES tone mapping): Mặt Trời phát sáng
   rực rỡ thật sự thay vì quả cầu vàng phẳng.
3. **Trái Đất 3 lớp:** texture ngày + lớp mây trôi (additive, quay chậm hơn) + viền
   khí quyển xanh (BackSide sphere).
4. **Vành đai Sao Thổ texture thật** — phải remap UV của RingGeometry theo bán kính
   (mặc định UV của RingGeometry là phẳng theo XY, texture strip sẽ bị vẽ sai).
5. **Mặt Trăng** quay quanh Trái Đất (chu kỳ 27,3 ngày, khóa thủy triều), click được,
   có trong danh sách thiên thể.
6. **Vành đai tiểu hành tinh:** 650 viên đá InstancedMesh (1 draw call) giữa Sao Hỏa
   và Sao Mộc, tự quay quanh Mặt Trời.
7. **Nền dải Ngân Hà** (sphere 1500 đơn vị, BackSide) + 1.500 sao điểm gần hơn.
8. **Màn hình loading** với spinner — texture 6,4 MB cần ~1-2 giây; có timeout 8s
   để không bao giờ chặn app.

## Tương tác giáo dục (thiết kế cho học sinh tiểu học)

1. **🚀 Du hành (guided tour):** 9 điểm dừng từ Mặt Trời ra Sao Hải Vương, camera tự
   bay theo từng hành tinh, lời dẫn viết giọng kể chuyện cho trẻ em ("Chào mừng em
   lên tàu vũ trụ!"), có chấm tiến độ, kết thúc bằng huy hiệu "nhà thám hiểm" 🏅.
2. **🧠 Đố vui:** 10 câu trắc nghiệm song ngữ độ khó tiểu học, phản hồi tức thì
   (xanh/đỏ + giải thích "tại sao"), điểm ⭐ hiện liên tục, màn kết quả có huy chương
   theo điểm (🏆🥇🥈🎖️) và lời động viên. Đáp án đúng được rải đều các vị trí nút
   (có unit test chống "đáp án luôn là A").
3. **⚖️ Cân vũ trụ:** nhập cân nặng → thấy ngay mình nặng bao nhiêu trên Mặt Trăng,
   8 hành tinh và cả Mặt Trời (30 kg → 5,1 kg trên Mặt Trăng, 75,9 kg trên Sao Mộc,
   837 kg trên Mặt Trời!). Dạy khái niệm lực hấp dẫn qua trải nghiệm cá nhân.
4. **💡 "Bạn có biết?"** trong panel mỗi thiên thể: fact viết kiểu so sánh trẻ em hiểu
   được (pizza chảy trên Sao Kim, nhảy cao gấp 3 trên Sao Hỏa, mưa kim cương trên
   Sao Hải Vương, Mặt Trăng trôi xa bằng tốc độ móng tay mọc).

## Test (v2)

- **Unit 35/35** (15 test mới): texture file tồn tại trên đĩa, gravity hợp lệ
  (Trái Đất = 1, Mặt Trời max), tour đủ 9 điểm đúng thứ tự, quiz đủ 4 lựa chọn
  song ngữ + index đáp án hợp lệ + giải thích 2 thứ tiếng, công thức cân nặng.
- **E2E v2 27/27 + v1 16/16:** đảm bảo v1 **không hỏng** sau tái cấu trúc (chỉ đổi URL
  test từ `/` sang `/v1.html`). E2E v2 đi hết flow quiz 10 câu và xác nhận điểm
  chính xác 3/10 khi luôn chọn nút đầu — kiểm tra cả logic chấm điểm.

## Lỗi gặp phải & cách sửa (v2)

| # | Lỗi | Nguyên nhân | Sửa |
|---|---|---|---|
| 1 | E2E v1 fail toàn bộ, "module not found" kỳ lạ | Shell cwd vẫn kẹt ở `public/textures` từ lệnh tải texture; preview server cũng khởi động từ đó nên serve sai thư mục | `cd` về gốc, khởi động lại server. Bài học: lệnh `cd` trong compound command để lại trạng thái cho lệnh sau |
| 2 | 2 check E2E fail: đổi ngôn ngữ giữa chừng quiz không ăn | Quiz overlay `inset: 0; z-index: 50` phủ lên cả topbar → click VI/EN trúng overlay | `#topbar { z-index: 60 }` — 1 dòng CSS. Đây là **bug UX thật** mà chỉ E2E click thật mới bắt được |

Code app v2 chỉ phải sửa 1 lần (z-index) — pattern giống v1: unit test pass ngay,
lỗi thật nằm ở tầng tương tác trình duyệt.

## Token & chi phí (ước lượng, v2)

> **Lưu ý điều chỉnh:** con số gốc (~24.600) đếm toàn bộ 52 kB src2/ như viết từ đầu,
> nhưng `@import` style, `spread` dictionary, và 2 dòng re-export planets không phải
> "tư duy mới". Bảng dưới dùng con số đã hiệu chỉnh.

| Hạng mục | Kích thước | Token output (net-new) |
|---|---|---|
| `src2/data.js` — 299/301 dòng mới (quiz, tour, gravity, Moon, fun facts) | 14,7 kB | ~4.100 |
| `src2/i18n.js` — 20 key mới (v1 keys kế thừa qua spread tại runtime) | 2,9 kB | ~820 |
| `src2/main.js` — hoàn toàn mới (bloom, texture, tour/quiz/weight UI) | 22,6 kB | ~6.440 |
| `src2/style.css` — **net-new** 3,2 kB (phần còn lại là @import v1) | 3,2 kB | ~920 |
| `v2.html` + `vite.config.js` + landing `index.html` | ~7,5 kB | ~2.130 |
| Tests v2 (`v2-data.test.js` + `e2e-v2.mjs`) | 11,9 kB | ~3.390 |
| DEVLOG v2 + README update + lời thoại/lệnh | ~11 kB | ~3.500 |
| **Tổng output v2 (điều chỉnh)** | | **~21.300 tokens** |

Input tích lũy phiên v2 ước **~250–350k tokens** (context kế thừa toàn bộ phiên v1
+ 4 ảnh screenshot ~6k + kết quả E2E dài). So sánh hiệu suất:

- **Output/phút:** v1 ~2.100 token/phút, v2 điều chỉnh ~1.480 token/phút — chậm hơn
  do file lớn hơn và E2E quiz 10 câu chạy lâu; nhưng mật độ tính năng cao hơn nhiều.
- **Quyết định tiết kiệm nhất:** kế thừa qua import/spread/@import thay vì copy —
  tiết kiệm ~3.300 tokens output và tránh bảo trì 2 bản sao.
- **Đắt nhưng đáng:** 3 ảnh screenshot xác nhận (~4,5k tokens) — bắt được bloom/vành đai
  mà 43 check DOM không nói lên được.
- **Lãng phí tránh được:** lần này bỏ qua hook Vercel ngay không cần đọc lại docs.

## Chi phí tổng cộng để có v2 (v1 là tiền đề bắt buộc)

> "Nếu không có v1 thì không có v2" — chi phí thật của v2 là tổng cả hai phiên.

| | v1 | v2 (net-new) | **Tổng tích lũy** |
|---|---|---|---|
| Thời gian thực | 7 phút 38 giây | 14 phút 21 giây | **~22 phút** |
| Output tokens | ~16.000 | ~21.300 | **~37.300 tokens** |
| Input tokens tích lũy | ~120–180k | ~250–350k | **~370–530k tokens** |
| Unit tests | 20 | +15 | **35 tổng** |
| E2E checks | 16 | +27 | **43 tổng** |
| Bytes code nguồn | 38 kB | +38 kB net-new | **~76 kB** |
| Textures tải về | 0 | 6,4 MB (13 file) | **6,4 MB** |

**Tỷ lệ đòn bẩy của kế thừa:** v2 tạo ra nhiều tính năng hơn v1 gấp đôi
(bloom + texture + Moon + asteroid belt + tour + quiz + weight + fun facts)
với chi phí output chỉ gấp 1,33× (21.300 / 16.000) nhờ tái dùng ~14 kB
toán quỹ đạo, dữ liệu thiên văn và style base từ v1.

## Cấu trúc cuối (2 phiên bản)

```
solar-system/
├── index.html            # trang chọn phiên bản (landing)
├── v1.html  + src/       # BẢN 1 — giữ nguyên, không sửa logic
├── v2.html  + src2/      # BẢN 2 — kế thừa src/ qua import
│   ├── data.js   (14,7 kB)  # extend PLANETS v1 + Moon, quiz, tour, gravity
│   ├── i18n.js    (2,9 kB)  # extend STRINGS v1 + 20 key mới
│   ├── main.js   (22,6 kB)  # scene texture+bloom, tour/quiz/weight UI
│   └── style.css  (7,8 kB)  # @import style v1 + panel mới
├── public/textures/      # 13 texture 2K (6,4 MB, SolarSystemScope CC BY 4.0)
├── vite.config.js        # multi-page build (main, v1, v2)
└── tests/
    ├── (3 file test v1 — giữ nguyên)
    ├── v2-data.test.js   # 15 unit test
    └── e2e-v2.mjs        # 27 check E2E
```

## Nếu làm tiếp (v2+)

- Âm thanh: nhạc nền vũ trụ + giọng đọc lời dẫn tour (Web Speech API có giọng vi-VN)
- Chế độ so sánh kích thước: xếp các hành tinh cạnh nhau theo tỷ lệ thật
- Huy hiệu sưu tầm: thăm đủ 9 thiên thể, đạt 10/10 quiz → sticker lưu localStorage
- Quỹ đạo elip Kepler + độ nghiêng trục thật của từng hành tinh
- PWA để cài lên máy tính bảng lớp học, chạy offline hoàn toàn
