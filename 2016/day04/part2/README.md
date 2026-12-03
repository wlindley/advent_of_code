# AoC 2016 Day 4 Part 2 — Security Through Obscurity

## Consumer
Exports `manifest` (`index.ts`), `solver` (`domain/solver.ts`), and `Part2Visualizer` (`viz/Part2Visualizer.tsx`). Decrypts real room names via Caesar shift (`sectorId % 26`) to find the North Pole object storage room sector ID.

## Maintainer
Thin wrapper delegating all parsing, checksum validation, Caesar decryption, target search, and visualization to `2016/day04/shared` with `createDecryptedSearchPolicy('northpole object storage')`. Never imports from `part1/`.
