# Advent of Code Repository Rules

These project-scoped rules apply automatically across all Antigravity surfaces (Remote Agents, Desktop App, CLI, and IDE). Always read `docs/LEARNINGS.md` and `docs/SUBAGENTS.md` before designing a new puzzle solution.

## 1. Architecture & Code Quality
- **OOP, SOLID & DRY**: High cohesion, low coupling, polymorphic interfaces or total `Record<Kind, ...>` tables over type-tag `switch` chains.
- **Strict One-Way Module DAG**: `shared/core/` → `shared/viz/` and `<YYYY>/dayNN/shared/` → `partP/domain/` → `partP/viz/` → `site/`. Never import `part1/` from `part2/`, never cross-import between days, and never put `viz/` imports in `dayNN/shared/index.ts`.
- **Concise Units**: Keep every file `<= 185` lines and every function/method `< 30` LoC. Avoid nested functions unless closures are strictly required.
- **Immutability & Single Source of Truth**: Freeze domain value objects (`Object.freeze`)—never freeze `TypedArray`s. Compute derived values via properties/getters rather than storing redundant state; prefer properties over `get*()`/`set*()`.
- **Zero-Churn Part 2**: Model the Part 2 axis of change via polymorphic policy/strategy interfaces in `<YYYY>/dayNN/shared/` during Part 1 so Part 2 is a thin wrapper with zero edits to `shared/` or `part1/`.

## 2. Testing, TDD & V8 Coverage
- **Strict Red-Green-Refactor TDD**: Write failing tests first, implement minimal production code, then refactor while green.
- **100% V8 Coverage**: Maintain **100% Stmts / Branch / Funcs / Lines** on all non-UI `.ts` files (`npm run test:coverage`). Avoid default parameter values and unreachable `??` / `default` branches in covered `.ts` files.
- **No Auto-Generated Mocks**: Execute real production implementations across internal modules; use tiny hand-written fakes only at external boundaries (clock, filesystem, HTTP).
- **CI Hygiene**: Never write tight wall-clock timing assertions (`< 200 ms`; use generous bounds like `< 2000 ms`) or synchronous brute-force tests taking `> 15 s` under V8 coverage.

## 3. Repository & Visualizer Contracts
- Export `export const solver` in `<YYYY>/dayNN/partP/domain/solver.ts` and `export const manifest` in `<YYYY>/dayNN/partP/index.ts` (auto-discovered by `site/registry.ts`).
- Keep all files under `viz/` strictly `.tsx` (Vitest covers all `.ts` under `shared/`).
- Visualizer root must be `<div className="stack">` (no `.card`, no `<InputRunner>`—the host shell provides both). Call `usePlayback` unconditionally before early error returns, wire `<PlaybackControls />`, use light-mode CSS tokens only, and reuse `shared/viz/canvasTokens.tsx` for HiDPI Canvas 2D.
- Include concise Consumer + Maintainer `README.md` docs for each module.

## 4. Workflow, Commits & AoC Ethics
- **Per-Puzzle Shared Check**: After solving each day, check for reusable primitives worth extracting into `shared/core/` or `shared/viz/`. Keep production and test refactor commits separate.
- **Atomic Commits & Pushes**: Target ~100 LOC per commit (**hard limit `<= 200` non-markdown LOC**). Refresh `site/data/status/<YYYY>.json`, `site/data/quality.json`, and `site/data/tokenUsage.json`, run `npm run typecheck && npm run build`, and push to `main` after each completed day or refactor sub-step.
- **AoC Privacy & Safety**: Never commit `.aoc-session`, `.aoc-cache/`, personal puzzle inputs, personal answers in tests, or verbatim AoC prose. Never guess answers—verify via differential oracles/replays first, and stop to ask the user after 3 wrong submissions on any single part.
- **Wait-Time Accounting**: Record accurate `startedAt` and `verifiedAt` UTC timestamps in `site/data/status/<YYYY>.json`; subtract any multi-minute outages or human pauses via `humanWaitSeconds`.
