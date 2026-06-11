# Nhật ký phát triển — Trái Đất · Mặt Trăng · Mặt Trời

**App:** earth-moon-sun — vì sao có bốn mùa, pha Mặt Trăng và ngày–đêm (Three.js, 3 chế độ)
**Developer:** AI-assisted (Claude via Claude Code)
**Ngày:** 2026-06-11 · App đầu tiên của đợt build 5 app "khám phá thế giới"

## Thời gian

| Mốc | Thời điểm |
|---|---|
| Bắt đầu đợt build (kèm tạo `packages/shared`) | 06:24:57 |
| Hoàn thành: 13/13 unit test pass + build OK | 06:32:04 |

**~7 phút 07 giây** — lâu nhất trong 5 app vì gánh thêm việc tạo package
`@edu-playgrounds/shared` (i18n factory dùng chung) và copy 4 texture từ solar-system.

## Quyết định kiến trúc

1. **Một scene Three.js, ba chế độ** (bốn mùa / pha trăng / ngày–đêm) thay vì ba trang:
   cùng hình học Mặt Trời–Trái Đất–Mặt Trăng, chỉ đổi camera, slider và lớp hiển thị.
   Mỗi chế độ khai báo trong `MODE_CONFIG` (slider gì, nhãn gì, camera đặt đâu) —
   thêm chế độ mới chỉ là thêm một entry.
2. **Trục nghiêng cố định trong không gian** — chìa khóa dạy bốn mùa đúng: hierarchy
   `earthGroup > tiltGroup (rotation.z = 23.5°) > spinGroup > mesh`. `tiltGroup`
   KHÔNG xoay theo quỹ đạo, nên trục luôn chỉ một hướng — đúng như thực tế, và đó
   chính là lý do có mùa.
3. **Mốc thiên văn làm anchor:** `orbitAngle(day) = ((day − 172)/365.25)·2π` — ngày 172
   (hạ chí) đặt Trái Đất ở +X, vị trí mà cực Bắc (trục lệch về −X) ngả về phía Mặt Trời
   nên nhận nhiều nắng nhất. 4 marker xuân phân/hạ chí/thu phân/đông chí vẽ bằng CSS2DRenderer.
4. **Inset pha trăng vẽ tay bằng 2 nửa ellipse** trên canvas 140×140: nửa sáng cố định +
   đường phân giới (terminator) là ellipse có bán trục `R·(2f−1)` — kỹ thuật chuẩn để
   vẽ mọi pha bằng một công thức, khỏi cần 8 sprite.
5. **Texture có fallback màu phẳng** (`mapOrColor`): texture hỏng/thiếu thì app vẫn chạy
   — không bao giờ màn hình đen.
6. **Chống ngộ nhận phổ biến** ghi thẳng vào i18n: mùa KHÔNG phải do gần/xa Mặt Trời,
   pha trăng KHÔNG phải do bóng Trái Đất — mỗi chế độ có đoạn "Vì sao?" giải thích đúng.

## Test (13 unit, Vitest)

Toán thuần tách vào `data.js` không đụng DOM/Three: mùa đúng tại 4 mốc ngày, cặp mùa
Bắc–Nam đối nhau, `orbitAngle` đúng tại các mốc, 8 pha trăng tại 0/¼/½/¾ chu kỳ,
`illuminatedFraction` tại các điểm đặc biệt, ngày–đêm bằng dot product, vector vĩ–kinh độ
đơn vị, `approxDate`, và `langKeysMatch` (en/vi đủ key như nhau).

## Lỗi gặp phải

Không có lỗi phải sửa — test pass ngay lần chạy đầu. (Bài học từ solar-system đã trả
trước: tách logic thuần khỏi DOM, công thức viết trên giấy trước khi viết code.)

## Token (ước lượng, ~3.5 ký tự/token)

| Hạng mục | Kích thước | Token output |
|---|---|---|
| src (data + i18n + main + css) | 24,7 kB | ~7.000 |
| index.html + vite.config | 2,1 kB | ~600 |
| tests/data.test.js | 3,4 kB | ~1.000 |
| **Tổng** | **30,1 kB** | **~8.600** |

(Texture 4 file ~9 MB copy từ solar-system — 0 token.)

## Cấu trúc

```
earth-moon-sun/
├── index.html               # 3 tab chế độ, inset canvas pha trăng, slider thời gian
├── public/textures/         # sun / earth / moon / stars (tái dùng từ solar-system)
├── src/
│   ├── data.js              # toán thiên văn thuần — unit-testable
│   ├── i18n.js              # STRINGS vi/en + đoạn "Vì sao?" chống ngộ nhận
│   ├── main.js              # scene, MODE_CONFIG, inset pha trăng
│   └── style.css
└── tests/data.test.js       # 13 test
```
