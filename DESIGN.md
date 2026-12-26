# DESIGN.md — Lop5

- **Brand essence:** Trạm ôn thi Học kì 1 thân thiện, sáng sủa và dễ nhớ dành cho học sinh lớp 5 trên mọi màn hình (PC, iPad Air M2, điện thoại).
- **Art direction:** Learning Blue sạch sẽ kết hợp các thẻ bo tròn nhẹ (`20px` card, `14px` button/pill), icon SVG nét đều `stroke-width="2"` (không dùng emoji làm icon điều khiển), một điểm nhấn nhận diện theo màu từng bài học (khớp áp-phích ôn tập HK1).

## Tokens (xem nguồn chuẩn tại [css/tokens.css](./css/tokens.css))

- **Màu nền & chữ:** Canvas `#EFF6FF`, Surface `#FFFFFF`, Muted `#F1F5FD`, Text `#0F172A`, Muted Text `#475569` (WCAG AA ≥ 4.5:1), Border `#CBD5E1` / `#DCE7FA`.
- **Màu nhấn chức năng:** Primary `#2563EB`, Secondary `#F59E0B`, Success `#15803D` / `#DCFCE7`, Error `#DC2626` / `#FEE2E2`, Amber nudge `#B45309` / `#FEF3C7`.
- **6 màu bài học (HK1):** Bài 1 `#DC2626`, Bài 3 `#0284C7`, Bài 5 `#15803D`, Bài 9 `#4338CA`, Bài 10 `#7C3AED`, Bài 12 `#C2410C`.
- **Typography:** Tiêu đề `Baloo 2` (600/700), thân bài `Be Vietnam Pro` (400–700), fallback hệ thống tiếng Việt. Body & input tối thiểu `1rem` (`16px`), số liệu thống kê dùng `tabular-nums`.
- **Spacing & Radius:** Nhịp `4px/8px`; radius `10px` (sm), `14px` (md), `20px` (lg), `999px` (pill).
- **Motion:** Micro-transition `150ms cubic-bezier(0.2, 0.8, 0.2, 1)` chỉ trên `transform`/`background`/`border`/`color`, đặt trong `@media (prefers-reduced-motion: no-preference)`.
- **Hiệu ứng vui học:** nền tuyết / hoa đào rơi (trước thẻ ở trang chủ, **sau thẻ** khi học để không che chữ); đúng → pháo giấy `≤ 1.5s`, sai → rung nhẹ `360ms` rồi nhấn đáp án đúng (không để hiệu ứng sai vui hơn đúng); 3, 5, 10, 15... câu đúng liên tiếp → thông báo khen. Mèo đi/ngồi/ngủ/chơi len ở mép dưới (2 bé trên điện thoại, 3 bé từ `640px`), không chặn thao tác; khi học thì nghỉ lâu hơn và nằm hai bên thẻ câu hỏi nếu màn hình đủ rộng. Chỉ animate `transform`/`opacity` hoặc canvas `pointer-events: none`; luôn có nút đổi/tắt trên header và tự tắt chuyển động khi máy bật `prefers-reduced-motion`.

## Breakpoints & Layout Rules

- **Mobile (`320px–639px`, chuẩn `375×812`):** Header 1 hàng gọn (ẩn phụ đề dưới `480px`), Stats Bar 1 hàng 4 cột, `tablist` 3 cột bằng nhau (không cuộn ngang), bộ lọc quiz 2 cột, Mindmap dạng cây dọc.
- **Tablet (`640px–1023px`, chuẩn `768×1024` & iPad Air M2 dọc `820×1180`):** Thanh 6 bài tự xuống dòng từ `min-width: 720px` (không cắt chấm màu/không scrollbar), Mindmap dạng cây dọc ở portrait (`<= 1080px`).
- **Desktop & iPad Air M2 ngang (`1180×820`, `1440×900`):** Mindmap cây ngang có `.mm-root` dạng `position: sticky; inset-block-start: 4.5rem;` bám góc trên bên trái khi cuộn; câu hỏi trắc nghiệm + phản hồi + nút `Câu tiếp theo` nằm gọn trong khung `900px`.

## Component Rules

- Mọi nút/vùng chạm `≥ 44×44px` (`≥ 46–48px` cho đáp án & CTA chính), có `touch-action: manipulation` và `:focus-visible`.
- Không dùng màu đơn lẻ để báo trạng thái: luôn đi kèm icon SVG + nhãn chữ hoặc đường gạch chân (`::after` cho tab đang chọn).
- Modal dùng native `<dialog>` (`showModal()`, `aria-labelledby`, không gắn `role="dialog"`/`aria-modal`, `autofocus` nút Huỷ trong hộp thoại Reset, reset `returnValue`, `overscroll-behavior: contain`).

## Voice & Tone

Ngắn gọn, khích lệ, tự nhiên với học sinh lớp 5: *"Chính xác! Giỏi lắm!"*, *"Gần đúng rồi! Con kiểm tra lại dấu tiếng Việt và thử gõ lại nhé."*, *"Đúng / Đủ ý"*. Không dùng thông báo lỗi kĩ thuật khô cứng.

## Do / Don't

- **Do:** Dùng `document.createElement` + `textContent`; dùng đường dẫn tương đối `./...` cho tài nguyên `/Lop5/`; kiểm tra tràn ngang ở `320px`, `375px`, `768px`, `1440px`.
- **Don't:** Dùng emoji thay icon UI; dùng `<input>`/`<select>` nhỏ hơn `16px`; đặt `overflow: hidden` trên `html`/`body` để khoá scroll modal; đẩy `materials/` hay `*.pdf` lên Git.
