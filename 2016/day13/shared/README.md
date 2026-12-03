# AoC 2016 Day 13 Shared Cubicle Maze Domain

## User / Consumer Guide

`2016/day13/shared` provides the pure-TypeScript input parser, procedural wall predicate, wave-by-wave BFS policies, and trace builder for the procedural cubicle maze puzzle.

### Key Exports (`2016/day13/shared/index.ts`)

- `parseFavoriteNumber(rawInput)` — Parses and validates a trimmed non-negative safe integer `favoriteNumber`.
- `isWall(x, y, favoriteNumber)` — Evaluates `x*x + 3*x + 2*x*y + y + y*y + favoriteNumber` and checks odd `popcount32(sum >>> 0)`.
- `createShortestPathPolicy(targetX, targetY, maxVisited)` — Wave-by-wave BFS from `(1, 1)` to `(targetX, targetY)` with exact shortest-path reconstruction.
- `createReachableWithinPolicy(maxSteps)` — Bounded flood-fill counting all distinct open locations reachable within `<= maxSteps` steps.
- `CubicleMazeSolver(policy)` — Implements `PuzzleSolver<number, number, MazeTraceFrame>` with bounded wave trace sampling (`validateMaxSteps`, `sampleTraceIndices`).

## Developer / Maintainer Guide

### Module DAG

`types.ts` -> `parser.ts` -> `maze.ts` -> `index.ts`

Visualization components live under `viz/` (`CubicleMazeCanvas.tsx`, `CubicleMazeVisualizer.tsx`) and import from `../index` and `../../../../shared/viz`; `shared/index.ts` stays 100% pure TypeScript with zero `viz/` imports.
