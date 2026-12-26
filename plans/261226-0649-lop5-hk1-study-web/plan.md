---
title: "Lop5 HK1 Study Web App (Lịch sử & Địa lí)"
description: "Zero-build static multi-subject study web app for Grade 5 Semester 1 with interactive Mindmaps, MCQ, hybrid Essay/Fill tests, derived stats, and GitHub Pages (/Lop5/) deployment."
status: completed
priority: P1
effort: "14h"
branch: main
tags: [feature, frontend, education]
blockedBy: []
blocks: []
created: 2026-12-26
---

# Lop5 HK1 Study Web App

## Overview

Zero-build static web application (`HTML + CSS + Native ES Modules JS + JSON`) hosted on GitHub Pages under `/Lop5/` to help a Grade 5 student review Semester 1 exams on PC, iPad Air M2 (landscape & portrait), and mobile. Launches with **Lịch sử và Địa lí** (6 Semester 1 lessons from the revised 2026 *Kết nối tri thức với cuộc sống* textbook) and keeps a clean multi-subject shell for future subjects.

## Locked Brainstorm & Advisory Decisions

- **Handover mode (`--advice`):** Reviewed by `kongming` (same-model counsel on this host; Claude Fable / Codex Astra unavailable). Every phase carries per-task success criteria, mechanical verification, and the literal `## Failure Protocol`.
- **Source fidelity:** `SGK Lịch sử và Địa lí 5-mau.pdf` (130.7 MB, 124 image-only scan pages, QĐ 466/QĐ-BGDĐT 02/03/2026) is copied into gitignored `materials/` and transcribed page-by-page (at `dpi=220`) into `data/source/lich-su-dia-li-5-hk1.md` before authoring any mindmap or question.
- **Data layout:** Single `data/lich-su-dia-li/questions.json` (authored in 2-lesson batches with validator checks after each batch). Code files (`.js`, `.css`, `.py`, `.mjs`) MUST stay `<= 200 LOC`; `.json` and `.md` are explicitly exempt.
- **Stats model (Mastery):** Single source of truth in `localStorage` key `lop5:v1:progress` (`{ version: 1, answers: { [qId]: { status: "correct" | "wrong", attempts: number, updatedAt: number } } }`). `Đã học`, `Đúng`, `Sai`, `Tỷ lệ %` are purely derived by `computeStats()` using **latest status per unique question** (`Đúng + Sai === Đã học <= Tổng câu`), zero-division guard, orphan-ID immunity, subject-scoped Reset `<dialog>`, and validated JSON Export/Import.
- **Vietnamese `fill` grading:** Deterministic 2-tier pipeline (NO Levenshtein/fuzzy edit distance). Tier 0 canonicalizes (`NFC`, lowercase, collapse whitespace incl. `\u00A0`, outer punctuation, dashes, thousands separators, Vietnamese dates). Tier 1 exact match -> `correct`. Tier 2 diacritic-folded match (skipped if normalized answer length `<= 3` or `strictDiacritics: true`) -> `missing_diacritics` amber retry prompt without recording `wrong`. Essay keyword highlight uses Unicode-aware boundary regex `(^|[^\p{L}\p{N}])...(?=$|[^\p{L}\p{N}])` with `/iu`.
- **Responsive Mindmap:** Pure semantic nested `<ul>/<li>` + CSS flex/border connectors (zero JS coordinate math). Breakpoint `@media (max-width: 900px), (orientation: portrait) and (max-width: 1080px)` separates horizontal tree (PC & iPad Air M2 11"/13" landscape) from collapsible vertical tree (iPad portrait & mobile). Cloze ("Che từ khóa") buttons enforce `min-block-size: 44px` and `aria-pressed`.
- **Subpath safety:** `.nojekyll` at repo root; all HTML/CSS/JS/JSON refs strictly `./...` relative; verified against `http://127.0.0.1:8055/Lop5/`.
- **Non-goals:** No PWA Service Worker, no backend/auth/cloud sync, no timers/streaks/sound effects, no dark mode toggle, no external JS libraries, and no content for lessons outside Bài 1, 3, 5, 9, 10, 12.

## Extension Trace (2nd Subject: `khoa-hoc`)

- **Stable contract:** `data/subjects.json`, `data/<subjectId>/{lessons,mindmaps,questions}.json`, `js/data-loader.js`, `js/storage-service.js`, `js/answer-matcher.js`, and all UI views (`mindmap-view.js`, `mcq-view.js`, `essay-view.js`, `stats-bar-view.js`, `backup-modal-view.js`).
- **Pieces that change:** Flip `status` from `"coming-soon"` to `"ready"` in `data/subjects.json` and add `data/khoa-hoc/{lessons,mindmaps,questions}.json` using prefixed IDs (`kh5-bNN-<type>-XX`).
- **Proof:** `scripts/validate-data.py` dynamically loops over every `"ready"` subject in `data/subjects.json` and validates its bundle against the same schema.

## Phases

| # | Phase | Effort | Dependencies | Status |
|---|-------|--------|--------------|--------|
| 1 | [Project Setup, PDF Ingestion & SGK 2026 Transcription](./phase-01-start.md) | 2.5h | — | Pending |
| 2 | [Structured Subject Data, Mindmaps & Question Bank](./phase-02-structured-data-mindmaps-and-question-bank.md) | 3h | 1 | Pending |
| 3 | [Core Engine, Progress Storage & Answer Matcher](./phase-03-core-engine-storage-and-answer-matcher.md) | 2h | 2 | Pending |
| 4 | [Design System, Subject Picker & Interactive Mindmap UI](./phase-04-design-system-subject-picker-and-mindmap-ui.md) | 2.5h | 3 | Pending |
| 5 | [Trắc nghiệm, Tự luận (Hybrid), Reset & Backup/Restore UI](./phase-05-mcq-hybrid-essay-and-backup-modals-ui.md) | 2.5h | 4 | Pending |
| 6 | [Documentation, Quality Gate & GitHub Pages Readiness](./phase-06-docs-quality-gate-and-github-pages-readiness.md) | 1.5h | 5 | Pending |

## Key Risks & Verification Summary

- **Pre-2026 SGK contamination:** Mitigated by `dpi=220` renders, 6 per-lesson transcription micro-tasks with `[Trang X]` headings, and `scripts/validate-data.py` 2026 Fact-Anchor Check.
- **PDF >100 MB git push block:** Mitigated by updating `.gitignore` (`materials/`, `*.pdf`) *before* copying the PDF and asserting clean `git status --porcelain`.
- **Stats drift on retries/toggles:** Mitigated by derived-only `computeStats()` and `node --test scripts/test-core.mjs`.
- **Broken `/Lop5/` paths or mobile overflow:** Mitigated by `scripts/check-relative-paths.py` (HTML/CSS/JS/JSON), `scripts/serve-subpath.py`, and 4-viewport checks.

## Validation Log

- Planner self-verify: Verified workspace `e:\DATA\Family\Lop5` (only `.gitignore`), Node `v25.9.0`, Python `3.14.4`, PyMuPDF installed, PDF `130.7 MB` / 124 pages, and TOC page offsets (`PDF page = book page + 3`).
- Advisory review (`kongming`): Incorporated 2026 fact-anchor check, latest-status-per-unique-question stats invariant, 2-tier Vietnamese `fill` matcher (no Levenshtein), Unicode essay keyword regex, 11"/13" iPad Air M2 landscape/portrait media query, front-loaded validator + 2-lesson batching, and `/Lop5/` subpath smoke server.

<!-- slug: lop5-hk1-study-web -->
