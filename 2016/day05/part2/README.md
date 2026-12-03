# AoC 2016 Day 5 Part 2 — How About a Nice Game of Chess?

## Consumer
Exports `manifest` (`index.ts`), `solver` (`domain/solver.ts`), and `Part2Visualizer` (`viz/Part2Visualizer.tsx`). Cracks the 8-character positional MD5 door password using the sixth hex digit as slot index (`0..7`) and the seventh as slot character.

## Maintainer
Thin wrapper delegating MD5 scanning, positional slot filling, and playback visualization to `2016/day05/shared` with `POSITIONAL_PASSWORD_POLICY`. Never imports from `part1/`.
