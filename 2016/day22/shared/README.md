# AoC 2016 Day 22 Shared Grid Computing Domain

## User / Consumer Guide

`2016/day22/shared` provides the pure-TypeScript `df -h` parser, viable-pair counter, exact bipartite Joint A* goal-transfer solver, and unified `GridClusterSolver` for Advent of Code 2016 Day 22 ("Grid Computing").

### Key Exports (`2016/day22/shared/index.ts`)

- `parseStorageCluster(raw)` — Validates `df -h` node lines, checks `used + avail === size`, `usePct <= 100`, coordinate uniqueness, and dense `[0..maxX] × [0..maxY]` coverage in canonical row-major order (`StorageCluster`).
- `countViablePairs(cluster)` / `VIABLE_PAIRS_POLICY` — Counts ordered viable pairs in $O(N \log N)$ via sorted `Int32Array` + binary search `lowerBound`.
- `solveGoalTransfer(cluster)` / `GOAL_TRANSFER_STEPS_POLICY` — Finds exact minimum moves to bring `(width - 1, 0)` data to `(0, 0)` using bipartite Zero-Stale-Pop A* with consistent `slidingTileHeuristic`.
- `GridClusterSolver(policy)` — Implements `PuzzleSolver<StorageCluster, string, GridClusterFrame>` with bounded trace sampling via `DEFAULT_MAX_TRACE_STEPS = 240`.

## Developer / Maintainer Guide

### Module DAG

`types.ts` -> `parser.ts` / `viablePairs.ts` / `goalTransfer.ts` -> `solver.ts` -> `index.ts`

- Reuses `MinHeap` (`shared/core/heap.ts`), `DIRS_4` (`shared/core/grid.ts`), and `validateMaxSteps` / `sampleTraceIndices` (`shared/core/trace.ts`).
- `shared/index.ts` is 100% pure TypeScript and never imports `viz/`.
- UI components live under `shared/viz/` (`GridClusterCanvas.tsx`, `GridClusterVisualizer.tsx`).
