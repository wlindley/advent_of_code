# 2016 Day 24 Shared Solver & Visualizer

Shared pure-TypeScript domain solver and interactive visualizer for Advent of Code 2016 Day 24 ("Air Duct Spelunking").

## Consumer Usage

- `parseDuctMap(raw)` validates a rectangular `#` / `.` / `0`–`9` grid containing `'0'` with unique digits and returns a frozen `DuctMap`.
- `computePairwisePaths(map)` runs 4-neighbor BFS from each POI using `DIRS_4` and returns exact pairwise distances and cell trajectories.
- `solveHeldKarpTour(distances, returnToOrigin)` solves the exact bitmask Held-Karp TSP over POIs starting at `0`.
- `new DuctSpelunkingSolver(policy)` implements `PuzzleSolver<DuctMap, string, DuctTraceFrame>` using `OPEN_TOUR_POLICY` (Part 1) or `RETURN_TO_ORIGIN_POLICY` (Part 2).
- `viz/DuctSpelunkingVisualizer.tsx` renders step metrics, HiDPI Canvas maze/trail rendering, legend, and playback controls.

## Maintainer Architecture

- **Module DAG**: `types` <- `parser` / `bfs` / `tsp` <- `solver` <- `index.ts` <- `viz/*`.
- **Zero-UI Domain**: `index.ts` exports pure TypeScript only; `viz/` is imported solely by part visualizers.
- **Bounded Traces**: `DuctSpelunkingSolver.trace` samples at most `DEFAULT_MAX_TRACE_STEPS` (`240`) frames via `sampleTraceIndices`.
