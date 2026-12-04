# 2015 Day 13 — Shared Seating Graph & Held-Karp Solver

## Consumer Documentation

Provides the shared immutable domain model, solver, and round-table visualizer for AoC 2015 Day 13 ("Knights of the Dinner Table").

### Public Exports (`shared/index.ts`)
- `SeatingGraph`: parses directed happiness rules into an immutable `N × N` matrix and exposes `guestCount`, `directedDelta(subjectIdx, neighborIdx)`, `mutualHappiness(a, b)`, and `withNeutralGuest(name)`.
- `GUESTS_ONLY_POLICY` / `INCLUDE_HOST_POLICY`: `SeatingPolicy` strategies for Part 1 (invited guests) and Part 2 (inserting neutral host `'Me'`).
- `solveOptimalSeating(graph, policy)` / `buildSeatingTrace(solution, maxSteps)`: exact circular seating optimizer and bounded trace generator.
- `DinnerTableSolver`: `PuzzleSolver<string, string, SeatingTraceStep>` parameterized by `SeatingPolicy`.

### UI Components (`shared/viz/`)
- `DinnerTableVisualizer`: interactive round-table playback view using `usePlayback` and `PlaybackControls`.
- `DinnerTableCanvas`: HiDPI Canvas 2D banquet table renderer with green/red happiness arcs and active-pair highlights.

## Maintainer Documentation

- **Pure Domain / UI Split**: `shared/index.ts` is 100% pure TypeScript with zero React or DOM imports; `shared/viz/` imports only from `../index` and `../../../../shared/viz`.
- **Shared Core Reuse**: Delegates exact cycle optimization to `solveHeldKarp` (`closedCycle: true`, `goal: 'max'`) and trace sampling to `validateMaxSteps` / `sampleTraceIndices` in `../../../shared/core`.
- **Invariants**: `SeatingGraph.parse` requires at least 3 guests, at most `MAX_HELD_KARP_NODES`, no self-rules, no duplicate directed pairs, and completeness across all ordered pairs `(i, j)` with `i !== j`.
