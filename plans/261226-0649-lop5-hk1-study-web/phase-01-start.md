---
phase: 1
title: "Project Setup, PDF Ingestion & SGK 2026 Transcription"
status: done
priority: P1
effort: "2.5h"
dependencies: []
---

# Phase 1: Project Setup, PDF Ingestion & SGK 2026 Transcription

## Goal
Safely copy the 130.7 MB revised 2026 textbook PDF into gitignored `materials/`, render all 27 target pages at `dpi=220`, and transcribe each of the 6 Semester 1 lessons verbatim into `data/source/lich-su-dia-li-5-hk1.md` with mandatory `[Trang X]` anchors.

## Files to Create / Modify
- Modify: `.gitignore`
- Create: `.nojekyll`
- Create (gitignored): `materials/sgk-lich-su-va-dia-li-5-2026.pdf`, `materials/pages/*.png` (27 PNGs)
- Create: `scripts/render-sgk-pages.py` (`<= 200 LOC`)
- Create: `data/source/lich-su-dia-li-5-hk1.md`
- Create directories: `materials/`, `materials/pages/`, `css/`, `js/`, `data/source/`, `data/lich-su-dia-li/`, `assets/icons/`, `scripts/`, `docs/`

## Tasks & Steps

### Task 1.1 — Update `.gitignore`, add `.nojekyll`, and create directory scaffold
- Goal: Ensure `materials/` and `*.pdf` are ignored by Git *before* copying the 130.7 MB PDF, and scaffold empty project directories.
- Target files and symbols: `.gitignore`, `.nojekyll`, project subdirectories.
- Steps:
  1. Append the following lines to `e:\DATA\Family\Lop5\.gitignore`:
     ```gitignore

     # Local textbook & rendered page scans (never commit >100 MB PDFs)
     materials/
     *.pdf
     ```
  2. Create empty `e:\DATA\Family\Lop5\.nojekyll` (required for GitHub Pages static hosting without Jekyll filtering).
  3. Create directories: `materials`, `materials/pages`, `css`, `js`, `data/source`, `data/lich-su-dia-li`, `assets/icons`, `scripts`, `docs`.
- Success criteria: Git ignores any PDF inside `materials/` and `.nojekyll` exists at repo root.
- Verify: `git check-ignore -v materials/test.pdf && Test-Path .nojekyll` exits 0 and prints `.gitignore` plus `True`.

### Task 1.2 — Copy revised 2026 textbook PDF into `materials/`
- Goal: Keep a local working copy of the source textbook inside the project without exposing it to Git.
- Target files and symbols: `C:\Users\dangu\Downloads\SGK Lịch sử và Địa lí 5-mau.pdf` -> `materials/sgk-lich-su-va-dia-li-5-2026.pdf`.
- Steps:
  1. Copy the file using PowerShell `Copy-Item -LiteralPath "C:\Users\dangu\Downloads\SGK Lịch sử và Địa lí 5-mau.pdf" -Destination "e:\DATA\Family\Lop5\materials\sgk-lich-su-va-dia-li-5-2026.pdf"`.
  2. Verify file byte size matches the source (`137085518` bytes).
- Success criteria: `materials/sgk-lich-su-va-dia-li-5-2026.pdf` exists with exact byte length and is ignored by Git.
- Verify: `(Get-Item materials/sgk-lich-su-va-dia-li-5-2026.pdf).Length -eq 137085518; git status --porcelain` prints `True` and NO lines containing `materials` or `.pdf`.

### Task 1.3 — Render the 27 Semester 1 lesson pages at `dpi=220`
- Goal: Produce crisp readable PNG scans for all 27 pages covering Bài 1, 3, 5, 9, 10, 12.
- Target files and symbols: `scripts/render-sgk-pages.py` (constants `BOOK_PAGE_OFFSET = 3`, `LESSON_PAGES`, `DPI = 220`, function `render_pages()`).
- Steps:
  1. Write `scripts/render-sgk-pages.py` (`<= 200 LOC`) using PyMuPDF (`fitz`). Map book pages to 0-indexed PDF pages via `pdf_index = book_page + 3 - 1` (verified from TOC: book p.5 is PDF page 8, 1-indexed):
     - Bài 1 (`01`): book pages `5, 6, 7, 8` (PDF 8–11)
     - Bài 3 (`03`): book pages `16, 17, 18, 19` (PDF 19–22)
     - Bài 5 (`05`): book pages `25, 26, 27, 28` (PDF 28–31)
     - Bài 9 (`09`): book pages `40, 41, 42, 43` (PDF 43–46)
     - Bài 10 (`10`): book pages `44, 45, 46, 47, 48, 49` (PDF 47–52)
     - Bài 12 (`12`): book pages `51, 52, 53, 54, 55` (PDF 54–58)
  2. Save each image to `materials/pages/bai-<NN>-trang-<bookPage:02d>.png` (total = 4+4+4+4+6+5 = **27** files). Print rendered count and verify printed book page numbers match visually on first/last page.
  3. Run `python scripts/render-sgk-pages.py`.
- Success criteria: Exactly 27 readable PNG files exist under `materials/pages/` and none appear in `git status`.
- Verify: `(Get-ChildItem materials/pages/*.png).Count -eq 27; git status --porcelain | Select-String "materials|\.pdf"` prints `True` and zero matching lines.

### Task 1.4 — Transcribe Bài 1 (book pages 5–8)
- Goal: Capture verbatim 2026 textbook content for Bài 1 without relying on pre-2026 LLM memory.
- Target files and symbols: `data/source/lich-su-dia-li-5-hk1.md` (header + section `## Bài 1`).
- Steps:
  1. Read all 4 PNGs (`bai-01-trang-05.png` .. `bai-01-trang-08.png`) with vision (`MediaResolution: high` if needed for map labels/small text).
  2. Create `data/source/lich-su-dia-li-5-hk1.md` with document metadata header (book title, publisher, QĐ 466/QĐ-BGDĐT 02/03/2026, page offset note) and section `## Bài 1. Vị trí địa lí, lãnh thổ, đơn vị hành chính, Quốc kì, Quốc huy, Quốc ca`.
  3. Add subheadings `### [Trang 5]`, `### [Trang 6]`, `### [Trang 7]`, `### [Trang 8]`. Transcribe learning objectives, body text, *Em có biết*, *Câu chuyện lịch sử*, *Luyện tập*/*Vận dụng*, map captions, **exact 2026 administrative unit count**, and updated provincial names (e.g., Cột cờ Lũng Cú – tỉnh Tuyên Quang).
- Success criteria: All 4 pages are transcribed with exact 2026 numbers/names; zero blank page sections.
- Verify: `no verification needed` (covered mechanically in Task 1.10).

### Task 1.5 — Transcribe Bài 3 (book pages 16–19)
- Goal: Capture verbatim 2026 textbook content for Bài 3.
- Target files and symbols: `data/source/lich-su-dia-li-5-hk1.md` (append `## Bài 3`).
- Steps:
  1. Read `bai-03-trang-16.png` .. `bai-03-trang-19.png` via vision.
  2. Append `## Bài 3. Biển, đảo Việt Nam` with `### [Trang 16]` .. `### [Trang 19]`. Capture sea area, coastline, archipelagos (Hoàng Sa, Trường Sa and updated administrative units per 2026 text), islands, resources, sovereignty stories, *Em có biết*, and *Luyện tập* prompts.
- Success criteria: All 4 pages transcribed faithfully from the 2026 scans.
- Verify: `no verification needed` (covered mechanically in Task 1.10).

### Task 1.6 — Transcribe Bài 5 (book pages 25–28)
- Goal: Capture verbatim 2026 textbook content for Bài 5.
- Target files and symbols: `data/source/lich-su-dia-li-5-hk1.md` (append `## Bài 5`).
- Steps:
  1. Read `bai-05-trang-25.png` .. `bai-05-trang-28.png` via vision.
  2. Append `## Bài 5. Nhà nước Văn Lang, Nhà nước Âu Lạc` with `### [Trang 25]` .. `### [Trang 28]`. Capture timelines, capitals, kings, social hierarchy, cultural artifacts (trống đồng, thành Cổ Loa, nỏ thần...), legends, *Em có biết*, and *Luyện tập* prompts.
- Success criteria: All 4 pages transcribed faithfully from the 2026 scans.
- Verify: `no verification needed` (covered mechanically in Task 1.10).

### Task 1.7 — Transcribe Bài 9 (book pages 40–43)
- Goal: Capture verbatim 2026 textbook content for Bài 9.
- Target files and symbols: `data/source/lich-su-dia-li-5-hk1.md` (append `## Bài 9`).
- Steps:
  1. Read `bai-09-trang-40.png` .. `bai-09-trang-43.png` via vision.
  2. Append `## Bài 9. Triều Lý và việc định đô ở Thăng Long` with `### [Trang 40]` .. `### [Trang 43]`. Capture 1009–1010 dates, *Chiếu dời đô* key ideas, Lý Công Uẩn / Lý Thái Tổ, reasons Thăng Long was chosen, Văn Miếu / Quốc Tử Giám, cultural achievements, *Em có biết*, and *Luyện tập* prompts.
- Success criteria: All 4 pages transcribed faithfully from the 2026 scans.
- Verify: `no verification needed` (covered mechanically in Task 1.10).

### Task 1.8 — Transcribe Bài 10 (book pages 44–49)
- Goal: Capture verbatim 2026 textbook content for Bài 10.
- Target files and symbols: `data/source/lich-su-dia-li-5-hk1.md` (append `## Bài 10`).
- Steps:
  1. Read `bai-10-trang-44.png` .. `bai-10-trang-49.png` via vision (all 6 pages).
  2. Append `## Bài 10. Triều Trần xây dựng đất nước và kháng chiến chống quân Mông – Nguyên xâm lược` with `### [Trang 44]` .. `### [Trang 49]`. Capture economy/dike-building, the 3 resistance wars (1258, 1285, 1287–1288), key figures (Trần Thủ Độ, Trần Quốc Tuấn, Trần Quốc Toản, Trần Bình Trọng...), Hội nghị Diên Hồng, Bạch Đằng tactics, *Em có biết*, and *Luyện tập* prompts.
- Success criteria: All 6 pages transcribed faithfully from the 2026 scans.
- Verify: `no verification needed` (covered mechanically in Task 1.10).

### Task 1.9 — Transcribe Bài 12 (book pages 51–55)
- Goal: Capture verbatim 2026 textbook content for Bài 12.
- Target files and symbols: `data/source/lich-su-dia-li-5-hk1.md` (append `## Bài 12`).
- Steps:
  1. Read `bai-12-trang-51.png` .. `bai-12-trang-55.png` via vision (all 5 pages).
  2. Append `## Bài 12. Khởi nghĩa Lam Sơn và Triều Hậu Lê` with `### [Trang 51]` .. `### [Trang 55]`. Capture 1418–1427 timeline, Lê Lợi, Nguyễn Trãi, Lê Lai, Chi Lăng battle, 1428 Triều Hậu Lê founding, Hồng Đức era/law/map, Văn Miếu steles, *Em có biết*, and *Luyện tập* prompts.
- Success criteria: All 5 pages transcribed faithfully from the 2026 scans.
- Verify: `no verification needed` (covered mechanically in Task 1.10).

### Task 1.10 — Mechanically verify transcript completeness & LOC
- Goal: Confirm all 6 lesson headings, all 27 `[Trang X]` anchors, non-empty page blocks, and `render-sgk-pages.py <= 200 LOC`.
- Target files and symbols: `data/source/lich-su-dia-li-5-hk1.md`, `scripts/render-sgk-pages.py`.
- Steps:
  1. Run a one-line Python check verifying all 27 expected book page numbers (`5-8, 16-19, 25-28, 40-43, 44-49, 51-55`) appear as `### [Trang X]` headings with `>= 80` characters of content each, and all 6 `## Bài N` headings exist.
  2. Check line count of `scripts/render-sgk-pages.py` is `<= 200`.
- Success criteria: 0 missing lessons, 0 missing/empty page blocks, `render-sgk-pages.py <= 200 LOC`, and 0 `materials/` entries in `git status`.
- Verify: `python -c "import re, pathlib; t=pathlib.Path('data/source/lich-su-dia-li-5-hk1.md').read_text(encoding='utf-8'); exp=list(range(5,9))+list(range(16,20))+list(range(25,29))+list(range(40,50))+list(range(51,56)); found=re.findall(r'^### \[Trang (\d+)\]', t, re.M); parts=re.split(r'^### \[Trang \d+\]', t, flags=re.M)[1:]; assert [int(x) for x in found]==exp, f'Mismatch {found}'; assert all(len(p.strip())>=80 for p in parts), 'Short page block'; assert all(f'## Bài {b}' in t for b in [1,3,5,9,10,12]), 'Missing lesson'; print('TRANSCRIPT_OK:', len(found), 'pages'); assert len(pathlib.Path('scripts/render-sgk-pages.py').read_text(encoding='utf-8').splitlines())<=200"` exits 0 and prints `TRANSCRIPT_OK: 27 pages`.

## Verification
- Task 1.1–1.3 gitignore, copy size, and 27-page render checks pass.
- Task 1.10 transcript completeness check exits 0 and prints `TRANSCRIPT_OK: 27 pages`.
- `git status --porcelain` shows zero `materials/` or `*.pdf` entries.

## Risk Assessment
- **Risk:** Offset mismatch (`book_page + 3` shifted by a blank page). *Signal:* First PNG of Bài 1 does not show printed page `5`. *Response:* Stop and check PDF page index before rendering/transcribing; adjust `BOOK_PAGE_OFFSET` in `scripts/render-sgk-pages.py`.
- **Risk:** Small Vietnamese diacritics or map labels unreadable at `dpi=220`. *Signal:* Any uncertain word/number while reading a PNG. *Response:* Re-render that specific page at `dpi=300` before transcribing; never guess from memory.

## Failure Protocol
If any Verify step does not meet its stated pass condition, STOP this phase.
Do not improvise a fix, retry blindly, or reason around the failure.
Spawn the `kongming` subagent for next-step counsel and pass:
- the phase and task id,
- what you attempted (the steps you ran),
- the exact command and its full output,
- the pass condition it failed to meet.
Apply kongming's guidance, then re-run the Verify step.
If `kongming` cannot be spawned in this environment, STOP and report the same
failure evidence to the user. Never continue by self-reasoning.
