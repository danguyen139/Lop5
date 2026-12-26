---
phase: 4
title: "Design System, Subject Picker & Interactive Mindmap UI"
status: done
priority: P1
effort: "2.5h"
dependencies: [3]
---

# Phase 4: Design System, Subject Picker & Interactive Mindmap UI

## Goal
Build the responsive, kid-friendly design system, Subject Picker home screen, derived Stats Bar shell, and pure CSS interactive Mindmap (with Expand/Collapse and "Che từ khóa" cloze mode), plus automated relative-path checking and `/Lop5/` subpath local server.

## Files to Create / Modify
- Create: `assets/icons/favicon.svg`
- Create: `css/tokens.css`, `css/base.css`, `css/layout.css`, `css/mindmap.css` (each `<= 200 LOC`)
- Create: `js/mindmap-view.js`, `js/stats-bar-view.js`, `js/main.js` (each `<= 200 LOC`)
- Create: `index.html`
- Create: `scripts/check-relative-paths.py`, `scripts/serve-subpath.py` (each `<= 200 LOC`)

## Tasks & Steps

### Task 4.1 — Create favicon, tokens, base, and layout CSS
- Goal: Establish a warm, eye-comfortable light theme optimized for Grade 5 students across PC, iPad Air M2, and mobile.
- Target files and symbols: `assets/icons/favicon.svg`, `css/tokens.css`, `css/base.css`, `css/layout.css`.
- Steps:
  1. Create a crisp inline-friendly SVG `assets/icons/favicon.svg` (open book/compass icon).
  2. In `css/tokens.css`: declare `@layer reset, tokens, base, layout, components;` and semantic custom properties inside `@layer tokens`: soft warm canvas (`#F6F8FC`), crisp white card surface (`#FFFFFF`), high-contrast ink (`#1E293B`), muted text (`#475569`, WCAG AA `>= 4.5:1`), primary blue (`#2563EB`), success green (`#15803D` / `#DCFCE7`), error red (`#DC2626` / `#FEE2E2`), amber nudge (`#B45309` / `#FEF3C7`), `--tap-min: 44px`, and 6 distinct lesson accent colors (`--lesson-b01` .. `--lesson-b12`).
  3. In `css/base.css`: minimal reset in `@layer reset`, `Be Vietnam Pro` with Vietnamese-safe fallback (`system-ui, -apple-system, BlinkMacSystemFont, sans-serif`), NO fixed `font-size` on `html`, `min-block-size: 100dvh`, `env(safe-area-inset-*)`, `tabular-nums` helper class, `:focus-visible` outline ring, and `@media (prefers-reduced-motion: no-preference)` transitions.
  4. In `css/layout.css`: app shell header, Subject Picker responsive grid (`1` col mobile, `2` cols tablet, `3` cols PC), Stats Bar 4-card grid, segmented tab bar (`Sơ đồ Mindmap` | `Trắc nghiệm` | `Tự luận`), button variants (primary/secondary/ghost, all `min-block-size: 44px`, `touch-action: manipulation`), and `.visually-hidden` utility.
- Success criteria: All 3 CSS files stay `<= 200 LOC`, use logical properties, and enforce `>= 44px` tap targets.
- Verify: `no verification needed` (covered in Task 4.6).

### Task 4.2 — Create pure CSS responsive `css/mindmap.css`
- Goal: Render horizontal colored branch trees on PC & iPad Air M2 landscape (`1180×820` & `1366×1024`) and collapsible vertical trees on iPad portrait (`820×1180` & `1024×1366`) & mobile (`390×844`) with zero JS coordinate math.
- Target files and symbols: `css/mindmap.css` (classes `.mm-viewport`, `.mm-tree`, `.mm-root`, `.mm-branch`, `.mm-node`, `.mm-toggle`, `.mm-cloze`, `.mm-collapsed`).
- Steps:
  1. Style `.mm-viewport` with `overflow-x: auto; padding-block: 1rem;` so wide horizontal trees scroll inside the mindmap container — NEVER causing whole-page horizontal overflow.
  2. Default (desktop & iPad landscape): nested `<ul>/<li>` displayed as horizontal flex tree (`display: flex; align-items: center;`) with crisp CSS border/pseudo-element (`::before`/`::after`) connector lines colored by `--branch-color`.
  3. Add exact locked breakpoint `@media (max-width: 900px), (orientation: portrait) and (max-width: 1080px)` switching `.mm-tree` into a stacked vertical hierarchy with left-border indent connectors and full-width touch-friendly node cards.
  4. Style `.mm-cloze` (`<button type="button" aria-pressed="...">`) with `min-block-size: 44px`, dashed amber/slate masked pill when hidden (`data-revealed="false"`), and crisp tinted reveal state (`data-revealed="true"`).
  5. Style `.mm-collapsed > ul { display: none; }` for instant collapse/expand.
- Success criteria: Zero absolute-positioned SVG lines, zero JS layout math, clean horizontal-to-vertical switch at exact locked breakpoint, `<= 200 LOC`.
- Verify: `no verification needed` (covered in Task 4.6).

### Task 4.3 — Create `js/mindmap-view.js`
- Goal: Render interactive per-lesson Mindmaps with lesson selector pills, Expand All / Collapse All, per-branch toggle, and **"Che từ khóa"** tap-to-reveal mode.
- Target files and symbols: `js/mindmap-view.js` (export `renderMindmapView(container, { lessons, mindmaps, activeLessonId, onSelectLesson })`).
- Steps:
  1. Render lesson selector pills (`Bài 1`, `Bài 3`, `Bài 5`, `Bài 9`, `Bài 10`, `Bài 12`) with color dot + short title (`aria-pressed`).
  2. Render toolbar: **"Mở rộng tất cả"**, **"Thu gọn tất cả"**, and **"Che từ khóa"** toggle (`aria-pressed`).
  3. Recursively render `mindmaps[activeLessonId].branches` into semantic `<ul class="mm-tree">` / `<li>`. Nodes with `children` include a collapse `<button type="button" aria-expanded>` (min 44px target).
  4. When Cloze mode is ON, render each entry in `node.keywords` as `<button type="button" class="mm-cloze" aria-pressed="false">` (hidden label `"???"` or subtle masked bar with `aria-label="Hiện từ khóa"`) that reveals the real keyword text on tap (and can be re-tapped to hide again). When Cloze mode is OFF, display keywords cleanly as pill tags.
  5. Never use `innerHTML` with unescaped dynamic text — build DOM via `document.createElement` and `textContent`.
- Success criteria: Lesson switch, expand/collapse, and cloze reveal work smoothly with full keyboard/touch accessibility; `<= 200 LOC`.
- Verify: `no verification needed` (covered in Task 4.6).

### Task 4.4 — Create `js/stats-bar-view.js`
- Goal: Render the 4 derived stats cards (`Đã học`, `Đúng`, `Sai`, `Tỷ lệ %`) plus lesson filter, Reset button, and Backup/Restore button.
- Target files and symbols: `js/stats-bar-view.js` (export `renderStatsBar(container, { stats, lessons, filterLessonId, onFilterChange, onResetClick, onBackupClick })`).
- Steps:
  1. Display 4 equal cards using `tabular-nums`:
     - **Đã học**: `${stats.studied}/${stats.total}`
     - **Đúng**: `${stats.correct}` (green accent + check SVG)
     - **Sai**: `${stats.wrong}` (red accent + X SVG)
     - **Tỷ lệ đúng**: `${stats.studied === 0 ? '—' : stats.accuracy + '%'}` (zero-division safe)
  2. Render compact controls row: lesson filter `<select>` (`Tất cả 6 bài` + each lesson), **"Sao lưu"** button, and **"Reset"** button (ghost danger style).
  3. Include a single visually-hidden or subtle `aria-live="polite"` region for stat updates.
- Success criteria: Clean stats display obeying `Đúng + Sai === Đã học <= Tổng câu`; `<= 200 LOC`.
- Verify: `no verification needed` (covered in Task 4.6).

### Task 4.5 — Create `index.html` and `js/main.js`
- Goal: Wire the Subject Picker home view, active Subject Workspace shell, Mindmap tab, and clean placeholders for MCQ/Essay tabs (wired in Phase 5).
- Target files and symbols: `index.html`, `js/main.js`.
- Steps:
  1. Write `index.html` with `<html lang="vi">`, `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">`, `<meta name="text-scale" content="scale">`, Google Fonts `Be Vietnam Pro` (`display=swap`), relative `./assets/icons/favicon.svg`, relative `./css/*.css` stylesheets, `<header>`, `<main id="app">`, and `<script type="module" src="./js/main.js"></script>`.
  2. In `js/main.js` (`<= 200 LOC`): load subjects via `loadSubjects()` and progress via `loadProgress()`.
  3. Render **Subject Picker** (`#home`) showing `Lịch sử và Địa lí` as clickable active card (with its current derived stats summary if already loaded or `"Sẵn sàng • 6 bài"`) and other subjects as disabled `"Sắp có"` cards.
  4. When clicking an active subject, load bundle via `loadSubjectBundle()`, render compact top header (`← Chọn môn` + subject title), `renderStatsBar(...)`, 3-tab bar (`Sơ đồ Mindmap`, `Trắc nghiệm`, `Tự luận`), and active tab panel (Mindmap live now; MCQ & Essay show clean `"Đang hoàn thiện"` placeholder until Phase 5).
  5. Keep `activeLessonId` and `statsFilterLessonId` synchronized cleanly when switching tabs.
- Success criteria: Opening the app shows Subject Picker cleanly, clicking `Lịch sử và Địa lí` opens Mindmap + Stats Bar with zero errors, and all files stay `<= 200 LOC`.
- Verify: `no verification needed` (covered in Task 4.6).

### Task 4.6 — Create `check-relative-paths.py` & `serve-subpath.py` and verify `/Lop5/`
- Goal: Mechanically verify GitHub Pages `/Lop5/` subpath compatibility, JS syntax, and `<= 200 LOC` cap.
- Target files and symbols: `scripts/check-relative-paths.py`, `scripts/serve-subpath.py`.
- Steps:
  1. Write `scripts/check-relative-paths.py` (`<= 200 LOC`) scanning `index.html`, `css/*.css`, `js/*.js`, and `data/**/*.json` for any forbidden root-relative path (`/data/...`, `/js/...`, `/css/...`, `/assets/...`), `file://`, `localhost`, or unallowlisted external URLs (allow `fonts.googleapis.com`, `fonts.gstatic.com`, `www.w3.org/2000/svg`). Verify every local relative target resolves to an existing file inside repo root.
  2. Write `scripts/serve-subpath.py` (`<= 200 LOC`) using stdlib `http.server` to serve the repo root exclusively under URL prefix `/Lop5/` on `127.0.0.1:8055` (returning 404 for root `/` hits to catch subpath bugs immediately!).
  3. Run syntax check, relative-path check, LOC audit, and a quick Python smoke request against `serve-subpath.py` (start, fetch `/Lop5/`, `/Lop5/css/tokens.css`, `/Lop5/js/main.js`, `/Lop5/data/subjects.json`, assert HTTP 200, then terminate the server cleanly!).
- Success criteria: All checks exit 0, zero 404s under `/Lop5/`, zero orphan background server processes.
- Verify: `node --check js/*.js && python scripts/check-relative-paths.py && python -c "import pathlib, glob; files=sorted(glob.glob('js/*.js')+glob.glob('css/*.css')+glob.glob('scripts/*.py')+glob.glob('scripts/*.mjs')); bad=[(f,len(pathlib.Path(f).read_text(encoding='utf-8').splitlines())) for f in files if len(pathlib.Path(f).read_text(encoding='utf-8').splitlines())>200]; assert not bad, bad; print('ALL_LOC_OK', len(files))" && python -c "import subprocess, sys, time, urllib.request; p=subprocess.Popen([sys.executable,'scripts/serve-subpath.py']); time.sleep(1.2); try: [print(u, urllib.request.urlopen(u).status) for u in ['http://127.0.0.1:8055/Lop5/','http://127.0.0.1:8055/Lop5/css/mindmap.css','http://127.0.0.1:8055/Lop5/js/main.js','http://127.0.0.1:8055/Lop5/data/subjects.json']]; finally: p.terminate(); p.wait(5)"` exits 0 with all `200` and `ALL_LOC_OK`.

## Verification
- Task 4.6 command exits 0 with 0 path errors, `ALL_LOC_OK`, and HTTP 200 on all `/Lop5/` URLs.

## Risk Assessment
- **Risk:** CSS horizontal mindmap connectors misalign when Vietnamese text wraps to 3+ lines. *Signal:* Connector line sits above/below sibling card middle on `1180×820`. *Response:* Use `align-items: center` on flex row containers and pure `::before` border-left/border-top midpoints rather than hardcoded pixel heights.
- **Risk:** Background server left running on port `8055`. *Signal:* `Address already in use` on next run. *Response:* Always wrap smoke checks in `try/finally: p.terminate()`.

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
