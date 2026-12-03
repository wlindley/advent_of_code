# 2018 Day 20 Shared Regular Map

## Consumer Guide
- `parseRouteRegex(raw)` trims whitespace and validates anchored `^...$` route regular expressions (`N`, `S`, `E`, `W`, `(`, `|`, `)`).
- `buildFacilityMap(route)` traces the general set-of-positions room graph and runs exact FIFO BFS from `(0, 0)` into an immutable `FacilityMap`.
- `RegularMapSolver` implements `PuzzleSolver` parameterized by `FURTHEST_ROOM_POLICY` (Part 1: max shortest-path doors) or `DISTANT_ROOMS_1000_POLICY` (Part 2: rooms >= 1000 doors).
- `viz/FacilityVisualizer.tsx` and `viz/FacilityCanvas.tsx` render a HiDPI Canvas 2D facility maze with animated BFS wave expansion and playback controls.

## Developer Architecture
- **DAG**: `types.ts` -> `parser.ts` -> `facility.ts` <- `policy.ts` <- `solver.ts` -> `index.ts`. `shared/index.ts` has zero `viz/` imports.
- **General Branch Semantics**: Maintains a `Set<number>` of packed `(x, y)` active positions and a stack of `{ starts, ends }` frames so arbitrary concatenations after `(A|B)` branches work beyond simple detours.
- **Dense Grid & Immutability**: Compresses sparse room coordinates into a bounded `Uint8Array` door-mask grid and `Int32Array` BFS distance table inside a frozen `FacilityMap` with dynamic getters.
