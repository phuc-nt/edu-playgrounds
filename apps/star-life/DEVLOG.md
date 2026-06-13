# Nhật ký phát triển — Vòng đời ngôi sao

**App:** star-life — vòng đời ngôi sao theo khối lượng + biểu đồ HR (Three.js, 3 chế độ)
**Developer:** AI-assisted (Claude via Claude Code)
**Ngày:** 2026-06-11 · App thiên văn đầu tiên sau khi gỡ 4 app nông, nâng chuẩn "chiều sâu"

## Vì sao là app này

Sau khi xoá 4 app nông, định hướng mới: chỉ làm app **đủ sâu như solar-system /
earth-moon-sun** — 3D thật, số liệu khoa học thật, nhiều chế độ, chống ngộ nhận.
`star-life` được chọn làm app mở màn vì khái niệm sâu nhưng toán **cực gọn**:
toàn bộ vật lý là vài định luật lũy thừa, không phụ thuộc dữ liệu ngoài.

## Quyết định kiến trúc

1. **Toàn bộ vật lý là hàm thuần trong `data.js`** (19 test, không đụng DOM/Three):
   - `L ∝ M^3.5` (độ sáng), `R ∝ M^0.8` (bán kính dải chính),
     `T = T☉·(L/R²)^¼` (Stefan–Boltzmann), tuổi thọ `t ∝ M^-2.5`.
   - Phân loại quang phổ O B A F G K M theo ngưỡng nhiệt độ.
   - Màu sao = **bức xạ vật đen** (fit Tanner Helland) → RGB cho material 3D.
   - Tàn tích theo ngưỡng khối lượng chuẩn SGK: <8 M☉ lùn trắng, 8–20 sao
     neutron, >20 lỗ đen; siêu tân tinh khi ≥8 M☉.
2. **5 giai đoạn morph liên tục** (`appearanceAt`): tinh vân → tiền sao → dải
   chính → sao khổng lồ → tàn tích, mỗi giai đoạn có hệ số bán kính/độ sáng và
   nhiệt độ riêng. Bài học sửa giữa chừng: nhiệt độ **không nội suy sang giai
   đoạn sau** (sao khổng lồ đỏ không được "nóng dần" về phía sao lùn trắng) —
   tách riêng: bán kính/độ sáng ease *tới* giai đoạn sau, nhiệt độ ease *từ*
   giai đoạn trước rồi giữ.
3. **Biểu đồ HR vẽ tay trên canvas 2D** (`hrPlotXY` thuần, test được): trục
   nhiệt độ đảo (nóng bên trái), trục độ sáng log; dải chính là dải chéo; rắc
   5 sao thật làm mốc (Mặt Trời, Thiên Lang, Betelgeuse, Rigel, Proxima) +
   marker "sao của em" chạy theo.
4. **3 chế độ một scene** đúng khuôn `MODE_CONFIG` của earth-moon-sun: khám phá
   theo khối lượng / cuộc đời một ngôi sao (có play tua chậm) / biểu đồ HR.

## Lỗi & tinh chỉnh hình ảnh

- **Sao nặng tràn màn hình:** ban đầu `visualRadius` lũy thừa quá mạnh, sao
  30–50 M☉ và sao khổng lồ phủ kín khung hình. Sửa: nén log + cắt trần
  `MAX_VISUAL = 4.2` để mọi sao luôn vừa khung camera.
- **Sao khổng lồ vẫn xanh** (xem trên): do nội suy nhiệt độ sang tàn tích nóng
  15000 K. Sửa bằng quy tắc ease nhiệt độ ở mục kiến trúc #2 → giờ ra cam-đỏ đúng.
- **Tinh vân trông như sao đặc:** thêm xử lý riêng — lõi mờ (opacity 0.3),
  quầng sáng to, để đọc ra "đám mây khí" thay vì quả cầu rắn.

## Test

19 unit test (Vitest): định luật dải chính neo về Mặt Trời, đơn điệu theo khối
lượng, tuổi thọ giảm khi nặng, phân loại quang phổ, màu vật đen trong [0,1] và
sao nóng xanh hơn sao lạnh, ngưỡng siêu tân tinh/tàn tích, 5 giai đoạn phủ kín
[0,1] không hở, vị trí HR (nóng-sáng góc trên-trái, Mặt Trời giữa dải chính),
parity key i18n vi/en.

E2E riêng `tests/e2e-star-life.mjs` (13 check): Mặt Trời ra lớp G, 30 M☉ ra O/B
+ banner siêu tân tinh, 0.2 M☉ ra M, biểu đồ HR hiện, tua đời 25 M☉ qua tinh
vân → khổng lồ → lỗ đen, đổi VI⇄EN, 0 lỗi console — kèm ảnh từng giai đoạn.

## Cấu trúc

```
star-life/
├── index.html              # 3 tab chế độ, inset biểu đồ HR, slider
├── src/
│   ├── data.js             # toán thiên văn thuần — unit-testable
│   ├── i18n.js             # STRINGS vi/en + đoạn "Vì sao?" chống ngộ nhận
│   ├── main.js             # scene 3D (sao + quầng + đĩa bồi tụ), HR canvas, MODE_CONFIG
│   └── style.css
└── tests/data.test.js      # 19 test
```

(Không cần texture — sao vẽ bằng material phát sáng + màu vật đem từ nhiệt độ.)
