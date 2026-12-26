---
title: Fix Fable Audit Findings and Upgrade Question Bank to 124
date: 2026-12-26
summary: "Fixed all 4-expert Fable audit findings, upgraded Lop5 question bank 106→124 (80/26/18), balanced MCQs 20/20/20/20, passed Kongming GO and 3-viewport QA."
---

# Fix Fable Audit Findings and Upgrade Question Bank to 124

## What happened
Completed `/ak-fix --advice` for all findings from the 4-expert independent Fable audit of the Grade 5 HK1 History-Geography dataset (`data/source/lich-su-dia-li-5-hk1.md`, `data/lich-su-dia-li/mindmaps.json`, `data/lich-su-dia-li/questions.json`), synced discovery/docs counts, added permanent psychometric/integrity regression tests in `scripts/test-core.mjs`, and verified live on `http://127.0.0.1:8055/Lop5/` across `1440×900`, `768×1024`, `375×812`, and `320×700`.

## Key fixes
- **Source transcript (`data/source/lich-su-dia-li-5-hk1.md`):** Verified directly against rendered PNG scans (`bai-01-trang-06`, `bai-03-trang-18`, `bai-03-trang-19`, `bai-09-trang-43`, `bai-10-trang-48`, `bai-10-trang-49`, `bai-12-trang-53`): added `Đông Ti-mo`, verbatim Đội Hoàng Sa phrasing and Phạm Hữu Nhật inscription (`vâng mệnh`), noted `[nguyên văn SGK 2026 in "bờ bắc"]`, updated `cho quân đưa thuyền ra khiêu chiến`, added `sông Cửa Cấm`, and fixed `sông Kỳ Cùng`.
- **Mindmaps (`data/lich-su-dia-li/mindmaps.json`):** Closed all 13 Mindmap→Quiz coverage gaps across `b01`, `b03`, `b05`, `b09`, `b10`, `b12` with concise keywords (`Nguyên phi Ỷ Lan` / `Từ Đạo Hạnh` split, `Thượng hoàng Trần Nhân Tông`, `Khoa cử & nhân tài` / `Chu Văn An` split, `Cách cân voi`, `34 đơn vị (6 TP, 28 tỉnh)`). Split `b10-bd-diadanh` river/mountain compound pill into 4 short pills for mobile wrapping.
- **Question bank (`data/lich-su-dia-li/questions.json`):** Upgraded 106 → 124 items (80 MCQ, 26 Fill, 18 Essay). Fixed 2 placeholder leaks (`b01-fill-01`, `b05-fill-02`), double-correct distractor (`b09-mcq-05` → `Thành nhà Hồ (Thanh Hoá)`), `b09-fill-03` (`bắc` removed, `sông Cầu` accepted), `b03-mcq-04` (`địa phương nào`), `b03-mcq-10` & `b03-fill-04` (strict SGK p.19 `tham gia`), 6 `sgkRef` ranges, typos/wording, 9 longest-answer giveaways, and weak distractors. Added 16 MCQs + 2 Fills (`b01-fill-05` `chữ S` with `strictDiacritics: true`, `b03-fill-05` `đặc khu Trường Sa`). Expanded natural Grade 5 fill variants (later caught and replaced `"34 tỉnh"` with `"34 tỉnh, thành phố"`), refined all 18 essay rubrics, and rebalanced all 80 MCQs to `{0: 20, 1: 20, 2: 20, 3: 20}`.
- **Kongming sign-off catches (`Gemini Neon (High)`):** Initial review returned `REVISE` for 3 prompt-to-option giveaways in new MCQs (`b03-mcq-12`, `b10-mcq-13`, `b05-mcq-13`) and factually wrong `"34 tỉnh"` in `b01-fill-01`, plus polish on `b03-mcq-08`, `b12-mcq-14`, `b10-bd-diadanh`, LF endings, and `REVIEW.md` (`7/7 pass`). All fixed and re-verified to **`GO`**.
- **Tests & count sync:** Added permanent psychometric/integrity regression test in `scripts/test-core.mjs` (193 LOC `<= 200`). Synced counts (`124` / `80` / `26` / `44`) in `index.html`, `index.md`, `js/home-view.js`, `docs/project-overview-pdr.md`, and `docs/codebase-summary.md`.

## Verification
- `python scripts/validate-data.py`: `PASSED — 0 errors | lich-su-dia-li: lessons=6, mindmaps=6, total=124`
- `python scripts/check-relative-paths.py`: `PASSED: 0 errors`
- `node --check js/*.js`: `NODE_CHECK_OK`
- `node --test scripts/test-core.mjs`: `7/7 pass`
- LOC cap (`<= 200`): max `198` (`scripts/validate-data.py`), `193` (`scripts/test-core.mjs`)
- Browser QA (`http://127.0.0.1:8055/Lop5/`): `1440×900`, `768×1024`, `375×812`, `320×700` — `0` horizontal page overflow, `0` console errors, `0` HTTP 404s.

## Next steps
- Changes are uncommitted on `main`; run `/ak-git cm` (or `/ak-git cp`) when ready.
- Decide whether to keep or gitignore `data/source/lich-su-dia-li-5-hk1.md` before pushing to public repo `danguyen139/Lop5`.
- Enable GitHub Pages in repo settings once pushed.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
