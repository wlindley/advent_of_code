# 2017 Day 22 — Part 2: Sporifica Virus (Evolved 4-State)

## Consumer Guide
- **Entrypoint**: `2017/day22/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2017/day22/part2/domain/index.ts` exports `solver` (`SporificaSolver` bound to `EVOLVED_VIRUS_POLICY`).
- **Usage**: `solver.solve(solver.parse(rawInput))` returns the number of bursts causing an infection over `10,000,000` bursts.

## Maintainer Notes
- Delegates all grid parsing, dynamically doubling `Uint8Array` simulation, bounded viewport tracing, and HiDPI cluster heatmap rendering to `2017/day22/shared/` with zero dependency on `part1/`.
