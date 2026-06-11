# Nhật ký phát triển — Ánh sáng: Khúc xạ & Cầu vồng

**App:** refraction — định luật Snell, phản xạ toàn phần, lăng kính tán sắc, cầu vồng (ray tracing 2D)
**Developer:** AI-assisted (Claude via Claude Code)
**Ngày:** 2026-06-11 · App thứ 3/5 của đợt build

## Thời gian

| Mốc | Thời điểm |
|---|---|
| Bắt đầu (ngay sau water-cycle) | 06:35:10 |
| Hoàn thành: 13/13 unit test pass + build OK | 06:39:09 |

**~3 phút 59 giây**, gồm 1 vòng sửa test (xem Lỗi).

## Quyết định kiến trúc

1. **Quang hình học thật, không giả lập:** `optics.js` cài Snell dạng góc *và* dạng
   vector (`refract(d, n, n1, n2)` trả `null` khi phản xạ toàn phần), `criticalAngle`,
   `reflect`. Ba chế độ đều trace tia bằng đúng các hàm này — hình vẽ là *hệ quả* của
   vật lý, không phải hình minh họa vẽ sẵn.
2. **Tán sắc bằng công thức Cauchy:** `n(λ) = A + B/λ²` cho thủy tinh và nước, 7 màu
   của `SPECTRUM` theo bước sóng thật (đỏ 680nm → tím 410nm). Lăng kính và cầu vồng
   *tự* tách màu vì n khác nhau — không hard-code góc nào.
3. **Ba chế độ tăng dần độ khó:**
   - *Khúc xạ:* mặt phân cách ngang, slider góc tới, chọn vật liệu (nước/kính/kim cương),
     nút đảo chiều đặc→loãng để gặp phản xạ toàn phần (banner TIR), công thức Snell
     hiện số liệu sống.
   - *Lăng kính:* tam giác 60°, tia trắng vào giữa mặt trái, mỗi màu khúc xạ → giao mặt
     phải → ló ra thành quạt màu.
   - *Cầu vồng:* giọt nước tròn, slider tham số va chạm b; mỗi màu: khúc xạ vào →
     dây cung → phản xạ trong → dây cung → khúc xạ ra. Độ dài dây cung lấy từ
     `L = −2(P−c)·d` (giao tia–đường tròn khi điểm xuất phát nằm trên đường tròn).
4. **Số kiểm chứng được trong test:** góc lệch tối thiểu lăng kính n=1.5, A=60° ≈ 37.2°;
   góc cầu vồng đỏ ≈ 42°, tím ≈ 40.5° — đúng các giá trị giáo khoa.

## Test (13 unit, Vitest)

Snell 45° không khí→nước = 32.04°; TIR xuất hiện đúng sau góc tới hạn 48.6°;
dạng vector khớp dạng góc; thứ tự tán sắc (n đỏ < n tím); góc lệch tối thiểu lăng kính;
góc cầu vồng đỏ/tím; thứ tự bước sóng SPECTRUM; `langKeysMatch`.

## Lỗi gặp phải & cách sửa

| # | Lỗi | Nguyên nhân | Sửa |
|---|---|---|---|
| 1 | 2 test Snell fail: kỳ vọng 32.12° nhưng code trả 32.04° | Kỳ vọng tính với n=1.33, nhưng `MATERIALS.water = 1.333` (chính xác hơn): asin(sin45°/1.333) = 32.04° | Sửa kỳ vọng trong test — code đúng, test sai. Bài học cũ lặp lại: nghi ngờ test trước khi nghi ngờ app |

## Token (ước lượng, ~3.5 ký tự/token)

| Hạng mục | Kích thước | Token output |
|---|---|---|
| src (optics + i18n + main + css) | 22,5 kB | ~6.400 |
| index.html + vite.config | 2,1 kB | ~600 |
| tests/optics.test.js | 3,2 kB | ~900 |
| **Tổng** | **27,8 kB** | **~7.900** |

## Cấu trúc

```
refraction/
├── index.html               # 3 tab chế độ, slider góc/tham số b, chọn vật liệu
├── src/
│   ├── optics.js            # Snell, TIR, Cauchy, lăng kính, cầu vồng — thuần
│   ├── i18n.js              # STRINGS vi/en
│   ├── main.js              # ray tracing + vẽ 3 cảnh
│   └── style.css
└── tests/optics.test.js     # 13 test
```
