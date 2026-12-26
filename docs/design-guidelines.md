# Hướng dẫn thiết kế UI/UX (Design Guidelines)

Thiết kế dựa trên hệ thống **UI/UX Pro Max** (tông màu học tập thân thiện tiểu học) và **Modern Web Guidance** (`<dialog>`, ARIA tabs, forms & accessibility).

## 1. Hệ màu & Typography

- **Nền dịu mắt:** `--bg-canvas: #EFF6FF`, bề mặt thẻ `#FFFFFF`, chữ chính `#0F172A`, chữ phụ `#475569` (tương phản WCAG AA `≥ 4.5:1`).
- **Màu nhấn chức năng:** Primary `#2563EB`, Đúng `#15803D` / nền `#DCFCE7`, Sai `#DC2626` / nền `#FEE2E2`, Nhắc gõ dấu (hổ phách) `#B45309` / nền `#FEF3C7`.
- **6 màu nhận diện bài học:** Bài 1 `#DC2626`, Bài 3 `#0284C7`, Bài 5 `#15803D`, Bài 9 `#4338CA`, Bài 10 `#7C3AED`, Bài 12 `#C2410C`.
- **Font chữ:** `Baloo 2` (tiêu đề bo tròn thân thiện) + `Be Vietnam Pro` (thân bài tiếng Việt rõ nét), fallback `system-ui, -apple-system, BlinkMacSystemFont, sans-serif`.
- **Cỡ chữ & số liệu:** Không khoá `font-size` cứng trên `html`; body và mọi `<input>`/`<textarea>`/`<select>` tối thiểu `1rem` (16px, tránh tự zoom trên iPad/iOS Safari). Số liệu thống kê dùng `tabular-nums`.

## 2. Responsive & Sơ đồ Mindmap

- **Breakpoint chính của Mindmap:** `@media (max-width: 900px), (orientation: portrait) and (max-width: 1080px)`
  - **PC (`1280×800`) & iPad Air M2 ngang (`1180×820` / `1366×1024`):** sơ đồ nhánh ngang bằng HTML `<ul>/<li>` + đường nối CSS (không dùng JS tính toạ độ). Vùng cuộn ngang giới hạn riêng trong `.mm-viewport`, không làm tràn trang.
  - **iPad Air M2 dọc (`820×1180` / `1024×1366`) & Điện thoại (`390×844`):** tự chuyển sang cây dọc xếp tầng dễ đọc và dễ chạm.
- **Thanh chọn 6 bài học (`.lesson-strip`):** cuộn ngang trên màn hình nhỏ/cảm ứng, tự xuống dòng gọn ở `@media (min-width: 1024px)` để hiển thị đủ cả 6 bài mà không hiện thanh cuộn ngang trên Windows Chrome.

## 3. Khả năng tiếp cận & Tương tác cảm ứng

- **Không dùng emoji làm icon điều khiển:** toàn bộ icon dùng inline SVG đồng bộ trong [ui-helpers.js](../js/ui-helpers.js).
- **Vùng chạm tối thiểu:** `≥ 44×44px` (`48px` cho phương án trắc nghiệm và nút chính), có `touch-action: manipulation`.
- **Không chỉ dựa vào màu sắc:** trạng thái Đúng/Sai/Đang chọn luôn kết hợp màu + đường viền + icon SVG/gạch chân (`::after` cho tab đang chọn).
- **Native `<dialog>`:** mở bằng `.showModal()`, gắn `aria-labelledby`, không thêm `role="dialog"` hay `aria-modal` thừa, đặt `autofocus` vào nút **Huỷ bỏ** trong hộp thoại Reset, đặt lại `returnValue` khi đóng, chặn scroll nền bằng `overscroll-behavior: contain`.
- **Tabs (`role="tablist"`):** hỗ trợ phím mũi tên trái/phải và `e.preventDefault()`, không dùng `aria-controls` thừa.
- **Giảm chuyển động:** animation/transition nằm trong `@media (prefers-reduced-motion: no-preference)`.

Xem thêm [Kiến trúc hệ thống](./system-architecture.md) và [README](../README.md).
