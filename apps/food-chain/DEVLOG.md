# Nhật ký phát triển — Chuỗi thức ăn: Cỏ · Thỏ · Cáo

**App:** food-chain — hệ sinh thái săn mồi–con mồi dạng agent-based, canvas 2D
**Developer:** AI-assisted (Claude via Claude Code)
**Ngày:** 2026-06-11 · App thứ 4/5 của đợt build

## Thời gian

| Mốc | Thời điểm |
|---|---|
| Bắt đầu (ngay sau refraction) | 06:39:09 |
| Hoàn thành: 13/13 unit test pass + build OK | 06:42:47 |

**~3 phút 38 giây.**

## Quyết định kiến trúc

1. **Agent-based, không phương trình:** thay vì Lotka–Volterra (đúng nhưng trừu tượng),
   mỗi 🐰/🦊 là một agent có năng lượng, tầm nhìn, tốc độ: tìm thức ăn gần nhất trong
   tầm nhìn → đuổi → ăn → đủ năng lượng thì sinh con (năng lượng chia đôi cho con) →
   cạn năng lượng thì chết. Dao động quần thể *nổi lên* từ luật cá thể — học sinh thấy
   từng con cáo đuổi từng con thỏ, không phải đường cong trừu tượng.
2. **Cân bằng tham số là phần khó nhất** (`PARAMS`): thỏ nhanh sinh (ngưỡng 95) nhưng
   cáo được +45 năng lượng/con mồi và nhìn xa hơn (150 vs 110). Cap quần thể (140 thỏ,
   45 cáo) làm lưới an toàn chống bùng nổ. Mục tiêu: hệ dao động nhưng *không* sụp đổ
   trong vài phút quan sát.
3. **RNG seeded (mulberry32)** truyền vào `createWorld`/`step` thay vì `Math.random()`:
   mô phỏng tái lập được → unit test khẳng định được hành vi ("thỏ chết đói sau X giây",
   "hệ còn sống sau 60s sim") mà không flaky.
4. **Kịch bản "Nếu cáo biến mất thì sao?"** — một nút xóa hết cáo: thỏ bùng nổ → cỏ cạn
   → thỏ đói hàng loạt. Bài học cân bằng sinh thái nằm trong một cú click.
5. **Biểu đồ quần thể vẽ polyline trực tiếp** từ `history` (ghi mỗi 0.5s sim, giữ 480
   điểm): nhìn thấy dao động lệch pha thỏ–cáo kinh điển mà không cần thư viện chart.

## Test (13 unit, Vitest)

Tạo thế giới đúng số lượng và trong biên; thỏ chết đói đúng khung thời gian khi không
có cỏ; ăn khi kề; sinh sản khi đủ năng lượng (và năng lượng chia đôi); cap quần thể;
cáo bắt thỏ; cỏ mọc lại sau `grassRegrowSec`; history được ghi; hệ sinh thái sống sót
60 giây sim với tham số mặc định; `langKeysMatch`.

## Lỗi gặp phải

Không có — pass ngay lần đầu. Test "hệ sống sót 60s" chạy 134ms (nặng nhất repo)
nhưng đáng giá: nó khóa chặt việc chỉnh `PARAMS` sau này làm hệ sụp đổ.

## Token (ước lượng, ~3.5 ký tự/token)

| Hạng mục | Kích thước | Token output |
|---|---|---|
| src (sim + i18n + main + css) | 16,2 kB | ~4.600 |
| index.html + vite.config | 1,9 kB | ~550 |
| tests/sim.test.js | 4,4 kB | ~1.250 |
| **Tổng** | **22,4 kB** | **~6.400** |

## Cấu trúc

```
food-chain/
├── index.html               # chart + legend, nút +10🌿/+5🐰/+2🦊, kịch bản, tốc độ
├── src/
│   ├── sim.js               # mulberry32, createWorld, step — thuần, deterministic
│   ├── i18n.js              # STRINGS vi/en
│   ├── main.js              # render emoji, chart polyline, banner sự kiện
│   └── style.css
└── tests/sim.test.js        # 13 test
```
