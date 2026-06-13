# Nhật ký phát triển — Bầu trời đêm

**App:** night-sky — bầu trời sao thật từ mọi vĩ độ/giờ + 16 chòm sao (Three.js, 3 chế độ)
**Developer:** AI-assisted (Claude via Claude Code)
**Ngày:** 2026-06-11 · App thứ hai theo chuẩn "chiều sâu" mới

## Vì sao là app này

Trong nhóm ý tưởng thiên văn, đây là app có **câu chuyện dữ liệu thật mạnh nhất**:
sao thật, vị trí thật, chòm sao thật — không tham số hóa như star-life. Thử thách
nằm ở việc lấy dữ liệu thật mà giữ payload nhỏ, và ở hình học cầu (đổi tọa độ).

## Dữ liệu thật (nghiên cứu + cắt gọn)

- **Catalog sao HYG v4.2** (Codeberg, ~120k sao, CC BY-SA). Lưu ý: repo cũ trên
  GitHub đã archive, raw CSV 404 (chuyển sang Git LFS) — phải dùng URL
  `/media/` của Codeberg mới ra dữ liệu thật thay vì con trỏ LFS.
- **Đường nối chòm sao Stellarium** (sky culture "western", tham chiếu sao bằng
  số **HIP** — đúng khóa join với cột `hip` của HYG). `constellationship.fab`
  cũ đã bị bỏ; dữ liệu giờ là JSON.
- **Build-time trim** (script Node một lần): lọc sao mag ≤ 5,2 **cộng** mọi sao
  mà 16 chòm đã chọn cần tới (kể cả sao mờ — nếu không, hình que sẽ thiếu đỉnh);
  bỏ Mặt Trời (id 0, mag −26,7 — suýt lọt vì `hip ?? 0` coi 0 là falsy, phải
  lọc riêng theo `proper === 'Sol'`); rút còn 6 cột, RA đổi sẵn sang độ. Kết quả:
  **2.074 sao (358 có tên) + 16 chòm ≈ 80 KB** — nhỏ hơn một ảnh hero.

## Quyết định kiến trúc

1. **Toán cầu thuần trong `data.js`** (15 test): đổi xích đạo (RA/Dec) →
   chân trời (cao độ/phương vị) qua giờ sao địa phương (LST từ GMST + kinh độ)
   và góc giờ. Test bằng các sự thật kiểm chứng được: sao ở thiên đỉnh khi
   Dec = vĩ độ và trên kinh tuyến; cực bắc thiên cầu cao đúng bằng vĩ độ; ở Bắc
   Cực mọi sao có cao độ = xích vĩ; sao quá nam (Dec < φ−90°) không bao giờ mọc;
   sao quanh cực không bao giờ lặn. (Một test ban đầu **sai phía mình** — tưởng
   Dec −60° không mọc ở vĩ độ 21°, nhưng cao độ cực đại = 90−|φ−δ| = 9° > 0, vẫn
   ló lên; sửa thành Dec −75°.)
2. **Points cloud + ShaderMaterial** vẽ sao: kích thước theo cấp sao (sáng = to,
   có kẹp trần/sàn), màu theo chỉ số màu B−V (sao nóng xanh, sao lạnh đỏ — như
   Betelgeuse đỏ, Rigel xanh). Point-size scale theo `1/-z` để sao xa vẫn đều.
3. **Một thiên cầu, ba góc nhìn:** chế độ "trời từ một nơi" xoay cả `skyGroup`
   theo nghịch đảo phép đổi tọa độ (nghiêng cực xuống đúng vĩ độ + xoay theo
   LST) rồi đặt camera ở tâm nhìn lên, FOV 75° cho cảm giác nằm ngửa ngắm trời;
   sao dưới chân trời bị mờ đi (×0,06) thay vì xóa. Chế độ "thiên cầu" nhìn từ
   ngoài. Chế độ "chòm sao" bay camera tới chòm được chọn.
4. **Nhãn CSS2D** cho sao sáng có tên (mag ≤ 1,6) + tên 16 chòm; danh sách chòm
   song ngữ kèm **tên văn hóa** (Lạp Hộ, Đại Hùng, Nam Thập Tự…).

## Lỗi & tinh chỉnh

- **"Sol" lọt vào** (xem trên) — lọc riêng Mặt Trời.
- **Trời từ một nơi quá tối/thưa:** sao nhỏ + additive blending trên nền đen.
  Sửa: tăng kích thước nền (base 1,4 → 2,4) và nới FOV camera lên 75° → ra một
  bầu trời dày sao, sống động khi nhìn lên.

## Test

15 unit test (toán thời gian/sao, đổi tọa độ, hình học thiên cầu, kích thước &
màu sao, danh sách địa điểm 2 bán cầu, parity i18n). E2E riêng
`tests/e2e-night-sky.mjs` (13 check): cloud tải & vẽ, số sao thấy được từ Hà Nội
khác Sydney (1003 vs 1082 — đúng theo bán cầu), Bắc Cực có sao quanh cực, đổi
chế độ, bay tới Orion (sáng nhất = Rigel), đổi VI⇄EN, 0 lỗi console — kèm ảnh.

## Cấu trúc

```
night-sky/
├── index.html                  # 3 tab, place picker, danh sách chòm sao
├── public/data/
│   ├── stars.json              # 2.074 sao HYG đã cắt gọn (~77 KB)
│   └── constellations.json     # 16 chòm, đường nối theo HIP (~3 KB)
├── src/
│   ├── data.js                 # toán cầu thuần — unit-testable
│   ├── i18n.js                 # vi/en + tên chòm sao + "Vì sao?" chống ngộ nhận
│   ├── main.js                 # Points cloud + shader, 3 chế độ, nhãn CSS2D
│   └── style.css
└── tests/data.test.js          # 15 test
```

Nguồn dữ liệu: HYG database (CC BY-SA), đường chòm sao từ Stellarium (sky culture western).
