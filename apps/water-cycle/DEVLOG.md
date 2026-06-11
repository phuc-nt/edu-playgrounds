# Nhật ký phát triển — Vòng tuần hoàn của nước

**App:** water-cycle — bốc hơi → ngưng tụ → mưa → dòng chảy, mô phỏng hạt 2D canvas
**Developer:** AI-assisted (Claude via Claude Code)
**Ngày:** 2026-06-11 · App thứ 2/5 của đợt build

## Thời gian

| Mốc | Thời điểm |
|---|---|
| Bắt đầu (ngay sau earth-moon-sun) | 06:32:04 |
| Hoàn thành: 10/10 unit test pass + build OK | 06:35:10 |

**~3 phút 06 giây** — nhanh nhất đợt: scaffold (vite config, i18n wiring, topbar UI)
đã thành khuôn từ app 1, chỉ còn viết sim và cảnh.

## Quyết định kiến trúc

1. **Mô hình hạt với state machine:** 150 giọt nước trong pool tái dùng, mỗi giọt là một
   vòng đời `ocean → vapor → held (trong mây) → rain → river → ocean`. Học sinh nhìn thấy
   *từng giọt* đi hết chu trình — đúng tinh thần "vòng tuần hoàn" hơn là các mũi tên tĩnh.
2. **Địa hình là một hàm thuần** `surfaceY(x)`: biển bên trái, bờ tại `x = 0.52W`, sườn
   dốc lên đỉnh núi tại `0.78W`. Mọi logic va chạm (mưa rơi chạm đất, dòng chảy men sườn)
   đều hỏi hàm này — vẽ và mô phỏng không bao giờ lệch nhau.
3. **Mưa chỉ rơi giữa bờ và đỉnh núi** (`canRainAt`): cố ý, để mọi giọt mưa rơi xuống đất
   liền đều chảy *xuôi sườn về biển* — giai đoạn "dòng chảy" (runoff) luôn quan sát được,
   không có giọt nào kẹt sau núi.
4. **Hai slider nhân–quả:** ☀️ nhiệt (tốc độ bốc hơi `0.004 + heat/100·0.10` giọt/s) và
   💨 gió (tốc độ mây trôi). Học sinh vặn nắng to → nhiều hơi nước → mây dày → mưa nhiều:
   chuỗi nguyên nhân hiện ra trước mắt.
5. **4 nút giai đoạn** (bốc hơi / ngưng tụ / mưa / dòng chảy) đặt đúng vị trí xảy ra trên
   cảnh; bấm vào mở giải thích. `infoTitle.dataset.stage` nhớ giai đoạn đang mở để đổi
   ngôn ngữ re-render đúng nội dung.

## Test (10 unit, Vitest)

`sim.js` thuần (không canvas): địa hình đơn điệu trên sườn, đỉnh là điểm cao nhất,
tốc độ bốc hơi tăng theo nhiệt, tốc độ trôi tăng theo gió, `canRainAt` đúng vùng
(không mưa trên biển, không mưa sau núi), 4 giai đoạn đủ chuỗi vi/en, `langKeysMatch`.

## Lỗi gặp phải

Không có — pass ngay lần đầu.

## Token (ước lượng, ~3.5 ký tự/token)

| Hạng mục | Kích thước | Token output |
|---|---|---|
| src (sim + i18n + main + css) | 16,8 kB | ~4.800 |
| index.html + vite.config | 1,7 kB | ~500 |
| tests/sim.test.js | 2,5 kB | ~700 |
| **Tổng** | **21,0 kB** | **~6.000** |

## Cấu trúc

```
water-cycle/
├── index.html               # 4 nút giai đoạn, slider nhiệt + gió
├── src/
│   ├── sim.js               # địa hình, tốc độ bốc hơi/trôi, vùng mưa — thuần
│   ├── i18n.js              # STRINGS vi/en, giải thích từng giai đoạn
│   ├── main.js              # pool 150 giọt, mây, render canvas
│   └── style.css
└── tests/sim.test.js        # 10 test
```
