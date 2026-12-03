# 2017 Day 14 — Part 2: Disk Defragmentation (Connected Regions)

## Consumer Guide
- **Entrypoint**: `2017/day14/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2017/day14/part2/domain/index.ts` exports `solver` (`DiskDefragSolver` bound to `REGION_COUNT_POLICY`).
- **Usage**: `solver.solve(solver.parse(rawInput))` returns the count of 4-connected used regions in the 128x128 disk bitmap.

## Maintainer Notes
- Delegates all Knot Hash unpacking, `DisjointSet` component labeling, trace generation, and HiDPI Canvas rendering to `2017/day14/shared/` with zero dependency on `part1/`.
