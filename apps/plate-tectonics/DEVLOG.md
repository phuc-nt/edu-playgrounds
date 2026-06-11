# Nhật ký phát triển — Kiến tạo mảng

**App:** plate-tectonics — ba kiểu ranh giới mảng: tách giãn, hội tụ, trượt ngang (canvas 2D)
**Developer:** AI-assisted (Claude via Claude Code)
**Ngày:** 2026-06-11 · App thứ 5/5, chốt đợt build

## Thời gian

| Mốc | Thời điểm |
|---|---|
| Bắt đầu (ngay sau food-chain) | 06:42:47 |
| Hoàn thành: 11/11 unit test pass + build OK | 06:48:21 |

**~5 phút 34 giây** — lâu thứ nhì đợt, một phần vì phiên chạm trần context và phải
nén (compaction) giữa chừng khi đang viết `main.js`.

## Quyết định kiến trúc

1. **Ba chế độ = ba cảnh vẽ riêng**, mỗi cảnh dạy một hiện tượng bằng chuyển động:
   - *Tách giãn (divergent):* mặt cắt sống núi giữa đại dương — cột magma đập nhịp,
     dung nham gối, và **sọc từ tính** đối xứng hai bên rift trôi ra xa
     (`spreadOffset(t, speed) = t·speed·14`, băng sọc rộng `STRIPE_W = 46px`) —
     chính là bằng chứng lịch sử của thuyết tách giãn đáy biển.
   - *Hội tụ (convergent):* mảng đại dương uốn cong chui xuống (quadratic bend +
     `lineDashOffset` làm vệt chuyển động), buồng magma phập phồng, núi lửa phun
     theo chu kỳ 3–5s, thỉnh thoảng sao động đất ở rãnh.
   - *Trượt ngang (transform):* nhìn từ trên xuống, con đường + dòng sông vắt qua đứt
     gãy bị uốn đàn hồi `min(stress,1)·46px` rồi **gãy giật** — offset thành vĩnh viễn,
     màn hình rung (`ctx.translate`), banner báo cường độ.
2. **Mô hình stick-slip là một hàm thuần** (`advanceStress`): ứng suất tích
   `+dt·speed·0.12`, chạm ngưỡng 1 thì trượt, reset 0, trả `magnitude = 4.5 +
   min(stress,2)·1.5`. Toàn bộ "động đất" của app đứng trên 6 dòng code test được.
3. **Đường + sông làm thước đo biến dạng:** mắt người không thấy đá trượt, nhưng thấy
   ngay con đường thẳng bị cong dần rồi đứt lệch — đúng cách các nhà địa chất đo
   trượt thật ở đứt gãy San Andreas (có trong phần "Ví dụ thật" của i18n).
4. **Mỗi chế độ kèm ví dụ thật:** sống núi giữa Đại Tây Dương (~2,5 cm/năm — "nhanh cỡ
   móng tay em mọc"), Andes/Phú Sĩ/Himalaya, San Andreas — neo mô phỏng vào thế giới.

## Test (11 unit, Vitest)

3 ranh giới đủ bộ name/hint/why/example ở cả vi lẫn en; ứng suất tích không trượt dưới
ngưỡng; mảng nhanh tích nhanh hơn; trượt + reset 0 khi vượt ngưỡng; lặp đủ bước thì
chắc chắn trượt; magnitude trong khung 4.5–7.5, đơn điệu theo ứng suất; `spreadOffset`
tuyến tính theo t và speed; `stripeIndexAt` chia băng đúng và đối xứng qua rift;
`langKeysMatch`.

## Lỗi gặp phải

Không có lỗi code — 11/11 pass ngay lần đầu. Sự cố duy nhất là *vận hành*: context của
phiên bị nén giữa lúc viết `main.js`, phải đọc lại các file đã viết để nối mạch —
mất ~1 phút, không mất dữ liệu (file đã ghi xuống đĩa trước khi nén).

## Token (ước lượng, ~3.5 ký tự/token)

| Hạng mục | Kích thước | Token output |
|---|---|---|
| src (data + i18n + main + css) | 21,4 kB | ~6.100 |
| index.html + vite.config | 1,8 kB | ~550 |
| tests/data.test.js | 3,0 kB | ~850 |
| **Tổng** | **26,2 kB** | **~7.500** |

## Cấu trúc

```
plate-tectonics/
├── index.html               # 3 tab ranh giới, banner động đất, slider tốc độ mảng
├── src/
│   ├── data.js              # stick-slip, magnitude, spreadOffset — thuần
│   ├── i18n.js              # STRINGS vi/en + ví dụ thật từng ranh giới
│   ├── main.js              # 3 cảnh canvas: rift / hút chìm / đứt gãy
│   └── style.css            # theme dung nham
└── tests/data.test.js       # 11 test
```
