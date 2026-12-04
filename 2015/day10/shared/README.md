# `2015/day10/shared` — Look-and-Say Sequence Engine & Visualizer

## Consumer Guide
Pure TypeScript typed-array Look-and-Say engine, parameterized solver, and shared React growth visualizer for Advent of Code 2015 Day 10 ("Elves Look, Elves Say").

- `index.ts`: pure TypeScript barrel exporting `parseSeedDigits`, `lookAndSayStep`, `formatDigitPrefix`, `countDigitBreakdown`, `runLookAndSay`, `LookAndSaySolver`, `CONWAY_CONSTANT`, `PREVIEW_LIMIT`, and snapshot types. Zero React/DOM imports.
- `viz/LookAndSayVisualizer.tsx` & `viz/GrowthChartCanvas.tsx`: interactive HiDPI Canvas 2D visualizer plotting `log10(length)` growth and convergence toward Conway's constant (`λ ≈ 1.303577`), digit composition breakdown (`1`, `2`, `3`, `other`), and color-coded prefix ribbon with `<PlaybackControls>` bounded to 500 frames.

## Maintainer Guide
- `types.ts`: constants (`CONWAY_CONSTANT`, `PREVIEW_LIMIT`) and immutable interfaces (`DigitBreakdown`, `LookAndSayStep`, `LookAndSayResult`).
- `sequence.ts`: validates decimal digit strings into compact `Uint8Array` bytes (`0..9`), runs linear-pass run-length encoding into pre-sized `2 * src.length` buffers (`writeCountDigits` handles single-digit fast path and multi-digit counts), and captures per-round immutable snapshots via `runLookAndSay`.
- `solver.ts`: `LookAndSaySolver(rounds)` validates `rounds`, iterates `lookAndSayStep` directly in `solve()` without per-round snapshot allocations, and delegates trace capping/sampling to `validateMaxSteps` and `sampleTraceIndices` from `shared/core`.
