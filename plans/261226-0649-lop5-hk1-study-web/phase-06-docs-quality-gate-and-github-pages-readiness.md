---
phase: 6
title: "Documentation, Quality Gate & GitHub Pages Readiness"
status: done
priority: P2
effort: "1.5h"
dependencies: [5]
---

# Phase 6: Documentation, Quality Gate & GitHub Pages Readiness

## Goal
Author clean Vietnamese project docs matching the sibling `AV3`/`Toan` conventions, run the full automated quality gate across data, tests, paths, LOC, and Git hygiene, and confirm GitHub Pages readiness for `https://danguyen139.github.io/Lop5/`.

## Files to Create / Modify
- Create: `README.md`
- Create: `docs/project-overview-pdr.md`
- Create: `docs/system-architecture.md`
- Create: `docs/design-guidelines.md`
- Create: `docs/codebase-summary.md`
- Create: `docs/deployment-guide.md`

## Tasks & Steps

### Task 6.1 — Write `README.md` and `docs/*`
- Goal: Document purpose, local preview, SGK 2026 source handling, architecture/stats invariants, how to add a 2nd subject, and GitHub Pages `/Lop5/` deployment.
- Target files and symbols: `README.md`, `docs/project-overview-pdr.md`, `docs/system-architecture.md`, `docs/design-guidelines.md`, `docs/codebase-summary.md`, `docs/deployment-guide.md`.
- Steps:
  1. Write concise `README.md` linking to all 5 docs, local preview commands (`python scripts/serve-subpath.py` -> `http://127.0.0.1:8055/Lop5/`), and validation commands.
  2. Write `docs/project-overview-pdr.md` covering target audience (Grade 5 Semester 1), revised 2026 SGK constraint (`QĐ 466/QĐ-BGDĐT 02/03/2026`), 6 lessons, locked Mastery stats rules, 2-tier Vietnamese `fill` rules, and non-goals.
  3. Write `docs/system-architecture.md` covering ES module boundaries, `lop5:v1:progress` schema, `computeStats()`, and step-by-step recipe to add a 2nd subject (e.g., `khoa-hoc`).
  4. Write `docs/design-guidelines.md` covering responsive palette, typography, `>= 44px` touch targets, `1080px`/`900px` Mindmap breakpoint for PC / iPad Air M2 / mobile, and WCAG contrast notes.
  5. Write `docs/codebase-summary.md` mapping every source file and script in the repo.
  6. Write `docs/deployment-guide.md` covering `.nojekyll`, strict `./...` relative paths for `/Lop5/`, GitHub Pages Settings (`Branch: main`, `/ (root)`), and pre-push PDF leak verification.
- Success criteria: All 6 Markdown files exist and every internal relative link resolves cleanly.
- Verify: `python -c "import pathlib, re; docs=['README.md']+sorted(str(p) for p in pathlib.Path('docs').glob('*.md')); assert len(docs)==6, docs; errs=[]; [errs.append((d,m)) for d in docs for m in re.findall(r'\]\((\./[^)#]+|\.\./[^)#]+)\)', pathlib.Path(d).read_text(encoding='utf-8')) if not (pathlib.Path(d).parent/m).resolve().exists()]; assert not errs, errs; print('DOCS_LINKS_OK:', len(docs))"` exits 0 and prints `DOCS_LINKS_OK: 6`.

### Task 6.2 — Run full mechanical quality gate
- Goal: Confirm zero errors across data validation, relative paths, JS syntax, unit tests, code LOC cap, and Git ignore safety.
- Target files and symbols: entire repository.
- Steps:
  1. Run all 6 checks chained in one command:
     - `python scripts/validate-data.py`
     - `python scripts/check-relative-paths.py`
     - `node --check js/*.js`
     - `node --test scripts/test-core.mjs`
     - Code LOC audit (`<= 200` lines on every `.js`, `.css`, `.py`, `.mjs` file)
     - Git safety check (`git status --porcelain` contains zero `materials/` or `.pdf` entries)
- Success criteria: All 6 checks pass cleanly with exit code 0 and zero PDF/materials leakage.
- Verify: `python scripts/validate-data.py && python scripts/check-relative-paths.py && node --check js/*.js && node --test scripts/test-core.mjs && python -c "import pathlib, glob; files=sorted(glob.glob('js/*.js')+glob.glob('css/*.css')+glob.glob('scripts/*.py')+glob.glob('scripts/*.mjs')); bad=[(f,len(pathlib.Path(f).read_text(encoding='utf-8').splitlines())) for f in files if len(pathlib.Path(f).read_text(encoding='utf-8').splitlines())>200]; assert not bad, bad; print('ALL_LOC_OK', len(files))" && python -c "import subprocess; out=subprocess.check_output(['git','status','--porcelain'], text=True); bad=[l for l in out.splitlines() if 'materials' in l.lower() or '.pdf' in l.lower()]; assert not bad, bad; print('GIT_CLEAN_OK')"` exits 0 and prints `ALL_LOC_OK` and `GIT_CLEAN_OK`.

### Task 6.3 — Read-only GitHub Pages check & publish instructions
- Goal: Inspect whether GitHub Pages is already enabled for `danguyen139/Lop5` without mutating remote settings or pushing unasked.
- Target files and symbols: remote repo `danguyen139/Lop5`.
- Steps:
  1. Run `gh api repos/danguyen139/Lop5/pages 2>&1` (note: HTTP 404 simply means Pages is not enabled yet — record status accurately).
  2. Report the exact command/GitHub Settings step to enable Pages on `main / (root)` and push the verified code via `/ak-git cp` once the user approves.
- Success criteria: Read-only check completed and accurate publish instructions presented to the user (do NOT push or commit without explicit request).
- Verify: `gh api repos/danguyen139/Lop5/pages 2>&1; Write-Output "CHECK_DONE"` prints either Pages JSON config or `404` status followed by `CHECK_DONE`.

## Verification
- Task 6.1 prints `DOCS_LINKS_OK: 6`.
- Task 6.2 full 6-part quality gate exits 0.
- Task 6.3 reports current GitHub Pages status clearly.

## Risk Assessment
- **Risk:** A stray copy of the PDF sits in repo root instead of `materials/`. *Signal:* `GIT_CLEAN_OK` assertion fails. *Response:* Remove or move the stray PDF into `materials/` immediately; never commit `*.pdf`.
- **Risk:** GitHub Pages 404s after push if `.nojekyll` or Pages source isn't enabled. *Signal:* `gh api` returns 404 or live URL returns 404. *Response:* Verify `.nojekyll` exists at root and instruct user to set Pages source to `Deploy from a branch -> main / (root)`.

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
