# 2018 Day 18 Shared Lumber Automaton

## Consumer Guide
- `parseLumberArea(raw)` trims outer blank lines and parses `.` / `|` / `#` into an immutable `LumberArea`.
- `stepLumberArea(area)` and `evolveLumberArea(area, targetMinutes, maxSimulationSteps)` advance the 8-neighbor cellular automaton with cycle detection and modular extrapolation.
- `LumberSolver` implements `PuzzleSolver` parameterized by `TEN_MINUTES_POLICY` (Part 1) or `ONE_BILLION_MINUTES_POLICY` (Part 2).
- `viz/LumberVisualizer.tsx` and `viz/LumberCanvas.tsx` render a HiDPI Canvas 2D landscape, resource-value curve, cycle-lock badge, and playback controls.

## Developer Architecture
- **DAG**: `types.ts` -> `parser.ts` -> `automaton.ts` <- `policy.ts` <- `solver.ts` -> `index.ts`. `shared/index.ts` has zero `viz/` imports.
- **Branchless Neighborhoods**: Copies the grid into a `(W + 2) x (H + 2)` `ACRE_OPEN`-padded `Uint8Array` so all interior cells use fixed neighbor offsets with zero boundary checks.
- **Immutability**: `LumberArea` freezes itself (`Object.freeze(this)`), keeps its backing `Uint8Array` private and mutable only in scratch buffers, and computes `treeCount`, `lumberyardCount`, and `resourceValue` dynamically.
