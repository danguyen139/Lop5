---
title: Lop5 HK1 Study Web Plan
date: 2026-12-26
summary: Created 6-phase handover-ready plan for Grade 5 Semester 1 web app with kongming advisory review
---

# Lop5 HK1 Study Web Plan

## What happened
- Completed brainstorming and created a 6-phase, handover-ready implementation plan (`--advice`) at `plans/261226-0649-lop5-hk1-study-web/plan.md` for the Grade 5 Semester 1 static study web app (`Lop5`), launching with Lịch sử và Địa lí (6 lessons: Bài 1, 3, 5, 9, 10, 12).
- Discovered that the provided textbook PDF (`SGK Lịch sử và Địa lí 5-mau.pdf`, 130.7 MB, 124 image-only scan pages) is the revised 2026 edition of *Kết nối tri thức với cuộc sống* (QĐ 466/QĐ-BGDĐT, 02/03/2026) with updated administrative geography (e.g., Cột cờ Lũng Cú – tỉnh Tuyên Quang).
- Spawned `kongming` advisory review (same-model counsel on this host) and folded its mitigations into the plan.
- Validated the plan with `ak plan validate` (`valid: true`) and a consistency check across all 6 phases and 34 tasks.

## Decisions
- Keep a zero-build static stack (`HTML + CSS + Native ES Modules JS + JSON`) for GitHub Pages under `/Lop5/`, matching sibling repos `AV3` and `Toan`.
- Copy the PDF into gitignored `materials/` (updating `.gitignore` first), render 27 target pages at `dpi=220`, and transcribe per lesson into `data/source/lich-su-dia-li-5-hk1.md` with `[Trang X]` anchors and a 2026 fact-anchor validator check.
- Use a single derived-state Mastery stats model (`lop5:v1:progress`, latest status per unique question: `Đúng + Sai === Đã học <= Tổng câu`) with subject-scoped Reset and validated JSON Backup/Restore.
- Use a deterministic 2-tier Vietnamese `fill` matcher (NFC, date/thousands normalization, `missing_diacritics` amber retry prompt, no Levenshtein) and Unicode-aware essay keyword highlighting.
- Render responsive Mindmaps as pure semantic HTML `<ul>/<li>` + CSS connectors with `@media (max-width: 900px), (orientation: portrait) and (max-width: 1080px)` covering PC, iPad Air M2 (11"/13" landscape & portrait), and mobile.

## Next steps
- Wait for user approval at the Post-Plan Handoff boundary.
- Execute with `/ak-cook plans/261226-0649-lop5-hk1-study-web/plan.md --advice`.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
