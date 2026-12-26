# Lop5 — Ôn thi Học kì 1 Lớp 5

Ứng dụng web tĩnh (zero-build) giúp học sinh lớp 5 hệ thống hoá kiến thức bằng **sơ đồ Mindmap**, luyện **Trắc nghiệm** và **Tự luận (kết hợp Điền khuyết + Tự luận dài)** trên PC, iPad Air M2 và điện thoại. Triển khai qua **GitHub Pages** tại đường dẫn `/Lop5/`.

- **URL dự kiến:** `https://danguyen139.github.io/Lop5/`
- **Repository:** `https://github.com/danguyen139/Lop5`
- **Môn học đã sẵn sàng (HK1):** **Lịch sử và Địa lí** — 6 bài trọng tâm (Bài 1, 3, 5, 9, 10, 12), trích xuất trực tiếp từ SGK *Kết nối tri thức với cuộc sống* (bản tái bản lần 2, QĐ 466/QĐ-BGDĐT ngày 02/03/2026).

## Chạy thử cục bộ (Local Preview)

Vì ứng dụng dùng native ES Modules và được host dưới subpath `/Lop5/`, hãy chạy server cục bộ đi kèm:

```powershell
python scripts/serve-subpath.py
```

Sau đó mở `http://127.0.0.1:8055/Lop5/`. (Truy cập gốc `/` sẽ trả 404 để phát hiện sớm lỗi đường dẫn tuyệt đối.)

## Kiểm tra dữ liệu & chất lượng

```powershell
python scripts/validate-data.py
python scripts/check-relative-paths.py
node --test scripts/test-core.mjs
node --test scripts/test-effects.mjs
```

## Tài liệu dự án

| Tài liệu | Nội dung |
|---|---|
| [Tổng quan sản phẩm & quy tắc học tập](./docs/project-overview-pdr.md) | Mục tiêu, nguồn SGK 2026, quy tắc thống kê Mastery và chấm tiếng Việt |
| [Kiến trúc hệ thống](./docs/system-architecture.md) | Luồng dữ liệu ES Modules, schema `lop5:v1:progress`, cách thêm môn thứ 2 |
| [Hướng dẫn thiết kế UI/UX](./docs/design-guidelines.md) | Bảng màu, typography (`Baloo 2` + `Be Vietnam Pro`), breakpoint iPad Air M2 |
| [Bản đồ mã nguồn](./docs/codebase-summary.md) | Danh mục đầy đủ file HTML/CSS/JS/Python/JSON và vai trò từng module |
| [Hướng dẫn triển khai GitHub Pages](./docs/deployment-guide.md) | Cấu hình `.nojekyll`, đường dẫn tương đối `/Lop5/` và kiểm tra trước khi push |
