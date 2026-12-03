# 2017 Day 15 — Part 2: Dueling Generators (Picky Judge)

## Consumer Guide
- **Entrypoint**: `2017/day15/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2017/day15/part2/domain/index.ts` exports `solver` (`DuelingGeneratorsSolver` bound to `PICKY_JUDGE_POLICY`).
- **Usage**: `solver.solve(solver.parse(rawInput))` returns the 16-bit match count over 5,000,000 filtered pairs (`A % 4 === 0`, `B % 8 === 0`).

## Maintainer Notes
- Delegates all parsing, Mersenne bit-folding LCG stepping, trace sampling, and binary comparison rendering to `2017/day15/shared/` with zero dependency on `part1/`.
