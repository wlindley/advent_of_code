# AoC 2016 Day 8 Part 2 — Two-Factor Authentication

## Consumer
Exports `manifest` (`index.ts`), `solver` (`domain/solver.ts`), and `Part2Visualizer` (`viz/Part2Visualizer.tsx`). Executes the 50×6 LCD instructions and decodes the 5×6 uppercase bitmap letters displayed on screen.

## Maintainer
Thin wrapper delegating LCD execution, canonical 5×6 OCR (`shared/core` `bitmapFont.ts`), and pixel-matrix visualization to `2016/day08/shared` with `DECODED_CODE_POLICY`. Never imports from `part1/`.
