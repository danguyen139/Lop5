---
title: Lop5 HK1 Study Web Implementation
date: 2026-12-26
summary: Implemented all 6 phases of Grade 5 Semester 1 web app with kongming checkpoints and live 4-viewport browser QA
---

# Lop5 HK1 Study Web Implementation

## What happened
- Executed `/ak-cook plans/261226-0649-lop5-hk1-study-web/plan.md --advice` end-to-end across all 6 phases in `e:\DATA\Family\Lop5`.
- Phase 1: Added `materials/` and `*.pdf` to `.gitignore` before copying the 130.7 MB 2026 revised SGK PDF (`QĐ 466/QĐ-BGDĐT 02/03/2026`), created `.nojekyll`, rendered 27 target pages at 220 DPI (`scripts/render-sgk-pages.py`, 52 LOC), and transcribed all 6 HK1 lessons verbatim into `data/source/lich-su-dia-li-5-hk1.md` capturing updated 2025/2026 administrative units (34 units: 6 cities, 28 provinces).
- Phase 2: Built `scripts/validate-data.py` (198 LOC, 21-phrase `BANNED_PRE_2026` check + per-lesson `sgkRef` binding), authored `data/subjects.json`, `data/lich-su-dia-li/lessons.json`, 6 mindmaps, and 106 questions (64 MCQ, 24 Fill, 18 Essay) across 3 batches (`PASSED — 0 errors`).
- Phase 3: Built `js/data-loader.js` (58 LOC), `js/storage-service.js` (181 LOC, Mastery `lop5:v1:progress`, prototype-safe import), `js/answer-matcher.js` (110 LOC, Vietnamese `oa/oe/uy` tone canonicalization, dash-spacing collapse, 2-tier Fill grading, Unicode essay keyword regex), and `scripts/test-core.mjs` (155 LOC, 6/6 passing).
- Phase 4: Built design system (`Baloo 2` + `Be Vietnam Pro`, `#EFF6FF` canvas, inline SVG icons, pure CSS responsive Mindmap with `@media (max-width: 900px), (orientation: portrait) and (max-width: 1080px)`), Subject Picker, Stats Bar, `check-relative-paths.py`, and `serve-subpath.py`.
- Phase 5: Built `css/quiz.css`, `js/home-view.js`, `js/mcq-view.js`, `js/fill-question-view.js`, `js/essay-view.js`, `js/backup-modal-view.js` (fixed `<dialog>` `returnValue` listener order before QA), and wired into `js/main.js`. Live browser QA on `http://127.0.0.1:8055/Lop5/` passed all 4 viewports (`1280×800`, `1180×820`, `820×1180`, `390×844`) and all 7 interactive flows with 0 console errors and 0 local 404s.
- Phase 6: Added 3-line `@media (min-width: 1024px)` `.lesson-strip` wrap rule in `css/mindmap.css`, authored Vietnamese `README.md` + 5 `docs/*` files (`DOCS_LINKS_OK: 6`), passed full 6-part mechanical quality gate (`ALL_LOC_OK 22`, `GIT_CLEAN_OK`), and verified GitHub Pages is currently HTTP 404 (not enabled yet).

## Decisions & Failure Protocol recoveries
- Task 2.1 (`validate-data.py` 216 > 200 LOC): consulted `kongming`, compacted cleanly to 198 LOC while closing subject-field and fail-closed transcript checks.
- Task 3.5 (`1418 - 1427` vs `1418–1427`): consulted `kongming`, collapsed `\s*[-–—]\s*` -> `-` in `normalizeText`.
- Task 4.6 (`css/mindmap.css` 211 > 200 LOC): consulted `kongming`, compacted to 160 LOC (now 164 LOC with desktop wrap).
- Task 5.4 (`js/essay-view.js` 230 > 200 LOC): consulted `kongming`, extracted `js/fill-question-view.js` (58 LOC) and moved `makeSelect`/`makeFeedbackBox` to `js/ui-helpers.js`.

## Next steps
- User reviews `data/source/lich-su-dia-li-5-hk1.md` public-repo visibility choice before pushing.
- Commit & push via `/ak-git cp`, then enable GitHub Pages (`Settings -> Pages -> Deploy from a branch -> main / (root)`).

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
