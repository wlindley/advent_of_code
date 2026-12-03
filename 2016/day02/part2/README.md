# 2016 Day 2 — Part 2: Bathroom Security (Diamond Keypad)

## Consumer Guide
- **Entrypoint**: `2016/day02/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2016/day02/part2/domain/index.ts` exports `solver` (`BathroomSecuritySolver` bound to `DIAMOND_KEYPAD`).
- **Usage**: `solver.solve(solver.parse(rawInput))` returns the hexadecimal bathroom code on the 5x5 diamond keypad.

## Maintainer Notes
- Delegates all instruction parsing, keypad stepping, bounded trace sampling, and tactile diamond keypad rendering to `2016/day02/shared/` with zero dependency on `part1/`.
