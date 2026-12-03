# 2018 Day 17 Shared Reservoir Engine

## Consumer Guide
- `parseGroundScan(raw)` parses `x=N, y=A..B` and `y=N, x=A..B` clay veins into an immutable `GroundScan`.
- `simulateReservoir(scan)` runs the iterative water simulation and returns a `ReservoirResult` with `settledCount`, `flowingCount`, and dynamic `reachableCount`.
- `ReservoirSolver` implements `PuzzleSolver` parameterized by `REACHABLE_WATER_POLICY` (Part 1) or `SETTLED_WATER_POLICY` (Part 2).
- `viz/ReservoirVisualizer.tsx` and `viz/ReservoirCanvas.tsx` render interactive HiDPI cross-sections with depth-window tracking and a minimap for tall scans.

## Developer Architecture
- **DAG**: `types.ts` -> `parser.ts` -> `simulation.ts` <- `policy.ts` <- `solver.ts` -> `index.ts`. `shared/index.ts` has zero `viz/` imports.
- **Iterative Stack**: Replaces recursion with an explicit `number[]` stack of `(x, y)` pour coordinates so `maxY ~ 1900` never overflows the call stack.
- **Immutability**: Value objects call `Object.freeze(this)`; backing `Uint8Array` grids are never frozen and are only copied for sampled trace frames.
