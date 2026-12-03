# 2026 Day 3 Shared Forest Domain

## User / Consumer
Pure TypeScript domain primitives shared across Day 3 parts:
- `types.ts`: `ForestPoint`, immutable `TreeSquare` (`corners`, `sideSquared`, `isAxisAligned`), and `ForestGrid` (`hasTree`, `treeCount`, `extractCellsCopy`, `trees`, `rowTreeXs`).
- `parser.ts`: `parseForestGrid` trims leading/trailing blank lines and rejects empty, ragged, or invalid maps with `SyntaxError`.
- `squares.ts`: `countAxisAlignedSquares`, `findAxisAlignedSquares`, and bounded `collectAxisAlignedSquares`.
- `policy.ts`: `ForestShapePolicy` strategy interface, `AXIS_ALIGNED_SQUARE_POLICY`, and bounded `traceForestDetection`.
- `solver.ts`: `FoggyForestSolver` adapting any `ForestShapePolicy` to `PuzzleSolver`.

## Developer / Maintainer
- `shared/index.ts` has zero React or DOM imports; `shared/viz/` holds UI components strictly decoupled from domain logic.
- `ForestGrid` copies its backing `Uint8Array` on construction and freezes metadata without calling `Object.freeze` on the TypedArray.
- Part 2 can plug in a new `ForestShapePolicy` without modifying `part1/` or `shared/viz/`.
