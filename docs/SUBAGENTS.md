# Autonomous Subagent Roster & Token-Efficient Operating Protocol

This document defines the specialized subagents and token-efficient workflow used to solve Advent of Code **one year at a time directly on `main`** (with **AoC 2026 daily releases prioritized first**), preserving 100% V8 coverage, clean `shared/` reuse, and atomic `<= 200 LOC` commits.

---

## 1. Empirical Token-Spend Findings & Guardrails

Auditing the first ~308 solved stars (`$521.86` est. API cost, `$1.69 / star`, 918 conversations) identified four dominant cost drivers:
1. **Long-lived coordinator context (`41%` of total spend, `$214.82`)**: Every coordinator turn paid for `~269K` cached tokens on Gemini 4 Neon. Eliminating 3-way worktree syncing, batching independent tool calls in parallel, and removing 15-minute CI polling cuts coordinator turns per star by ~60%.
2. **Double Neon pass per part (`~35%` of total spend, `~$183`)**: Running both `puzzle-analyst` AND `design-reviewer` on every Part 1 and every zero-churn Part 2 re-read the same inputs twice.
3. **Unbatched Flash turns (`22%` of total spend, `$113.06`)**: Sequential single-file writes and redundant `vite build` runs inside `tdd-builder` averaged 27–44 turns per part.
4. **Periodic CI polling (`~$15` direct + coordinator wakeups)**: 15-minute cron wakeups burned cached context even when idle.

### Cost-Reduction Rules (Target: `~$0.45–$0.65 / star`)
- **Single-Pass Part 1 Architect**: One `puzzle-analyst` (`Model: 'inherit'`) reads `puzzle.html`, `input.txt`, `shared/core/`, and `docs/LEARNINGS.md` once, self-reviews invariants & V8 100% branch traps, and delivers a build-ready blueprint directly to `tdd-builder`. Reserve a second `design-reviewer` only for genuinely tricky/high-risk days or failure recovery.
- **Zero-Neon Fast-Path for Zero-Churn Part 2**: When Part 1 already pre-built the Part 2 policy in `<YYYY>/dayNN/shared/`, skip Neon analysis/review and either write the thin Part 2 wrapper directly or delegate straight to `tdd-builder` (`Model: 'flash'`).
- **Batched Flash Builder**: Instruct `tdd-builder` (`Model: 'flash'`) to batch independent file writes in parallel and run only scoped `vitest --coverage` + `tsc --noEmit` + `npm run aoc -- run` (skipping redundant full `vite build` inside the subagent).
- **Single-Year Direct-on-`main` Execution**: Solve 1 year at a time directly on `main` (no `.worktrees/` sync overhead, `shared/` writable immediately).
- **Event-Driven CI Verification**: Check GitHub Actions status once after pushes instead of polling every 15 minutes; invoke `ci-watchdog` only when a workflow actually fails.
- **Day-Level Full Release Gate**: Submit each star live immediately after scoped 100% coverage passes, and run the full repo `test:coverage && metrics && build && tokens` gate once per completed day (2 stars) + after `shared/` refactors.

---

## 2. Priority Order & 2026 Daily Check

1. **AoC 2026 (Highest Priority)**: Check `adventofcode.com/2026` at least once daily (via recurring daily schedule and on session start). Whenever any new 2026 day is available, immediately solve all available 2026 puzzles before resuming the active back-catalog year.
2. **Back-Catalog Queue (1 Year at a Time)**: Finish remaining years sequentially (`2021` → `2020` → `2019` → `2018` → `2017` → `2016` → `2015`).

---

## 3. Subagent Roster

### `puzzle-analyst` — Combined Problem Analyst & Architect
- **Model Tier**: `inherit` (Gemini 4 Neon)
- **Trigger**: Part 1 of each new day (and Part 2 only when Part 2 requires new non-trivial algorithms beyond `dayNN/shared/`).
- **Mandate**: Read puzzle statement, input shape (never quote personal input), `shared/core/`, and `docs/LEARNINGS.md`; design a zero-churn Part 1 + Part 2 architecture; self-audit V8 100% branch safety, `< 30 LoC` functions, zero nested functions, and `<= 150 LOC` files; output a concrete build-ready blueprint + test matrix.

### `tdd-builder` — Strict Red-Green-Refactor Implementer
- **Model Tier**: `flash` (Gemini Flash)
- **Trigger**: Every Part 1 and Part 2 build.
- **Mandate**: Implement the blueprint in batched parallel writes using strict TDD, hit 100% Stmts/Branch/Funcs/Lines V8 coverage on scoped `vitest --coverage`, pass `tsc --noEmit`, run `npm run aoc -- run` (never submit), and report exact personal answer & elapsed ms.

### `refactorer` — Per-Puzzle & Shared-Module Extraction Specialist
- **Model Tier**: `flash` for straightforward extractions, `inherit` for new `shared/core/` API design or multi-year sweeps.
- **Trigger**:
  - **After EVERY solved puzzle (day)**: Audit the just-solved day against existing `shared/` and prior days; immediately extract any helper duplicated across 2+ days/years into `shared/core/` or `shared/viz/` (skip spawning a subagent if the day introduced zero reusable duplication).
  - **At year completion**: Run a full quality & `learnings-distiller` pass before advancing to the next year.
- **Discipline**: Separate production & test refactoring commits (`<= 200 LOC`), preserve 100% V8 coverage and strict one-way DAG (`shared/core` → `shared/viz` / `<YYYY>/dayNN/shared` → `partP/domain` → `partP/viz` → `site/`).

### `ci-watchdog` — On-Demand Build Failure Responder
- **Model Tier**: `inherit`
- **Trigger**: Invoked **only** when a post-push GitHub Actions check reports a failure (no idle 15-minute cron polling).
