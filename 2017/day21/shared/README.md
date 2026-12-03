# 2017 Day 21 Shared Fractal Art Engine & Visualizer

## User / Consumer Guide

`2017/day21/shared/` provides the D4-symmetry rule book parser, exact 3-step super-block fractal counter, full-grid enhancer, policy-driven `FractalArtSolver`, and Canvas 2D playback visualizer for AoC 2017 Day 21 ("Fractal Art").

### Public API (`index.ts`)

- `parsePatternMask(pattern, expectedSize)` / `d4Orientations(mask, size)` / `parseRuleBook(raw)`: Parses `2x2 => 3x3` and `3x3 => 4x4` `.`/`#` rules into flat `Int32Array` lookup tables expanded across all 8 dihedral D4 symmetries.
- `createInitialGrid()` / `enhanceGrid(grid, book)`: Direct full-grid cellular enhancement used for verification and preview frames.
- `expand3x3ThreeSteps(mask, book)` / `countLitAfterIterations(book, iterations)`: Exact sub-millisecond lit-pixel counter using the `3x3 -> 4x4 -> 6x6 -> 9x9` decomposition into 9 independent `3x3` child blocks.
- `FractalArtSolver(policy)`: `PuzzleSolver` parameterized by `ITER_5_POLICY` (Part 1) or `ITER_18_POLICY` (Part 2).

### Shared Visualization (`viz/`)

- `FractalCanvas`: HiDPI Canvas 2D pixel-art renderer showing lit pixels, subtle `2x2` / `3x3` block cut lines, and live lit-pixel density.
- `FractalVisualizer`: Interactive playback wrapper using `usePlayback` and `PlaybackControls`.

## Developer / Maintainer Notes

- **Exact top-left cropping**: For `gridSize > 81` (iterations >= 10), `trace` maintains an exact `81x81` top-left crop at every 3-iteration boundary (`81 = 27 * 3` blocks) while reporting global `gridSize` and `litPixels` from the super-block counter.
- **Strict module DAG**: `shared/index.ts` is pure TypeScript with zero `viz/` imports; `shared/viz/` imports only from `../index` and `../../../../shared/viz`.
