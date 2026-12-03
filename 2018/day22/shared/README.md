# 2018 Day 22 Shared Mode Maze

## Consumer Guide
- `parseCaveSpec(raw)` parses `depth: <D>` and `target: <X>,<Y>` into an immutable `CaveSpec`.
- `buildCaveRegionGrid(spec, width, height)` computes geological indices, erosion levels mod `20183`, and region types (`0` Rocky, `1` Wet, `2` Narrow) into an immutable `CaveRegionGrid`.
- `findFastestRescue(spec)` solves the 3-tool shortest-path rescue problem using `MinHeap`-backed A* from `(0, 0, TORCH)` to `(targetX, targetY, TORCH)`.
- `ModeMazeSolver` implements `PuzzleSolver` parameterized by `RISK_LEVEL_POLICY` (Part 1) or `FASTEST_RESCUE_POLICY` (Part 2).
- `viz/ModeMazeVisualizer.tsx` and `viz/ModeMazeCanvas.tsx` render a HiDPI Canvas 2D cave map with row-by-row risk scanning, rescue path tool coloring, auto-tracking viewport for tall caves, and playback controls.

## Developer Architecture
- **DAG**: `types.ts` -> `parser.ts` -> `geology.ts` -> `pathfinder.ts` -> `policy.ts` -> `solver.ts` -> `index.ts`. `shared/index.ts` has zero `viz/` imports.
- **Tool Encoding Invariant**: `TOOL_NEITHER = 0`, `TOOL_TORCH = 1`, `TOOL_CLIMBING = 2` matches forbidden region indices (`tool !== regionType`), making the alternate tool at any valid `(x, y, tool)` state `3 - regionType - tool`.
- **Immutability**: `CaveSpec`, `CaveRegionGrid`, policies, and trace frames are frozen via `Object.freeze`, while internal `Uint16Array` / `Uint8Array` buffers remain unfrozen and encapsulated behind defensive copy accessors.
