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

## Nâng cấp 2026-06-11 (chiều): nhật–nguyệt thực + fix pin Việt Nam

**Bug pin Việt Nam (báo bởi người dùng, kèm ảnh):** ghim đỏ nằm ở châu Phi thay vì
Việt Nam. Nguyên nhân: `latLonToVector` dùng quy ước "kinh độ 0 hướng +Z", còn
Three.js trải texture equirectangular lên `SphereGeometry` với tâm texture
(Greenwich) hướng **+X** và kinh độ đông tăng về **−Z**. Pin (16°B, 108°Đ) vì thế
rơi vào ~18°Đ — giữa Chad/Sudan. Sửa: viết lại mapping khớp Three.js
(`x = cosφ·cosλ, y = sinφ, z = −cosφ·sinλ`), chuyển `spinForHour` vào `data.js`
và dẫn lại công thức (`π − lonRad + (giờ−12)/24·2π`) kèm 3 test mới: Greenwich
tại +X, tọa độ pin đúng từng trục, trưa địa phương hướng đúng Mặt Trời, chu kỳ 24h.
Bài học: **hai công thức tự nhất quán với nhau vẫn có thể cùng sai so với texture**
— phải test against quy ước của thư viện, không chỉ test nội bộ.

**Chế độ 4 — Nhật–Nguyệt thực:** tái dùng hình học chế độ pha trăng, thêm:
- Bóng Trái Đất (nón cụt tối kéo về phía đối-Mặt Trời) + bóng Mặt Trăng (nón nhỏ
  hiện quanh trăng non để thấy nó **trúng hoặc trượt** Trái Đất) + vệt tối trên
  mặt đất khi nhật thực; Mặt Trăng nhuộm đỏ khi vào bóng Trái Đất.
- Nút preset 🌑/🌕 nhảy tới đúng cấu hình; nút 📐 nghiêng quỹ đạo — chìa khóa chống
  ngộ nhận "tháng nào cũng phải có thực": nghiêng vào là bóng trượt, banner giải thích.
- Toán thuần test được: `moonLocalPos(age, tilt)`, `eclipseAt(age, tilt, alignR)`.
  Vì cảnh nén khoảng cách Mặt Trăng ~15 lần, độ nghiêng hiển thị phóng đại 25°
  (text ghi rõ số thật ~5°); nhưng `eclipseAt` với **tỷ lệ thật** (alignR = 1.7/60)
  cho đúng kết luận: nghiêng 5.14° → tháng thường KHÔNG có thực — có test khẳng định.

7 test mới (tổng 20), E2E riêng `tests/e2e-eclipse.mjs` (4 check: banner nhật thực /
nguyệt thực / trượt bóng, 0 lỗi console). Thời gian nâng cấp ~25 phút, output thêm
~4.000 token (data +2,3 kB, main +3,9 kB, i18n +2,1 kB, test +2,4 kB, css +1 kB, E2E 2,3 kB).

## Nâng cấp 2 — 2026-06-11: ánh sáng thật + animation điện ảnh cho thực

Yêu cầu người dùng: "phải có mô phỏng ánh sáng và animation như thật". Nâng từ
trạng thái bật/tắt (có thực / không thực) lên **đường cong ánh sáng liên tục**:

- **Toán che khuất thật:** `discOverlapFraction` — công thức thấu kính (diện tích
  giao hai hình tròn) cho độ che Mặt Trời 0→100%; `solarObscuration(age, tilt)` và
  `lunarImmersion(age, tilt)` là hai đường cong mượt theo tuổi trăng, test được.
- **Trời tối dần như thật:** cường độ PointLight + AmbientLight giảm theo độ che
  (−80% / −55% lúc toàn phần) — cả cảnh 3D tối sầm đúng lúc toàn phần.
- **Khung "Nhìn từ Trái Đất":** canvas vẽ đúng góc nhìn người đứng dưới đất.
  Nhật thực: đĩa Trăng trượt qua đĩa Mặt Trời ở đúng offset góc từ toán, bầu trời
  chỉ tối hẳn khi che >90% (mũ bậc 3 — đúng như ngoài đời), **vành nhật hoa** lóe
  ra khi che 100%. Nguyệt thực: bóng tối Trái Đất (đường tròn to gấp 2,14 lần)
  **loang dần** qua mặt trăng, chuyển màu đồng đỏ theo độ chìm — trăng máu.
- **Trăng máu mượt:** màu Mặt Trăng 3D lerp trắng→đỏ đồng theo `lunarImmersion`
  thay vì đổi màu đột ngột; vệt bóng trên Trái Đất đổi sang texture gradient mềm,
  to và đậm dần theo độ che.
- **Animation quay chậm:** nút 🌑/🌕 giờ chạy một cú sweep ~6–12 s: Mặt Trăng lướt
  vào, **chậm dần như slow-motion** khi hai đĩa bắt đầu chạm nhau (0,55 → 0,3 →
  0,12 ngày/s theo độ che), dừng đúng cực đại. Kéo slider / bấm nút khác là hủy.
- Banner chỉ hiện khi ≥99%; pha một phần hiển thị **% bị che** chạy số.

4 unit test mới (tổng 24): lens formula (0 / 1 / một phần / đơn điệu), obscuration
toàn phần–một phần–lệch–nghiêng, immersion (nghiêng 25° chỉ sượt ~6% — ra quyết định
ngưỡng UI 8%). E2E viết lại thành 9 check chờ animation bằng `waitForFunction`
(banner ngay khi vào mode → % một phần → toàn phần → 100% trong inset → miss khi
nghiêng → nguyệt thực). Thời gian ~20 phút, output thêm ~5.000 token.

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
