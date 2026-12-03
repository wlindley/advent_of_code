# AoC 2016 Day 7 Part 2 — Internet Protocol Version 7

## Consumer
Exports `manifest` (`index.ts`), `solver` (`domain/solver.ts`), and `Part2Visualizer` (`viz/Part2Visualizer.tsx`). Counts IPv7 addresses supporting SSL (supernet ABA matched by hypernet BAB).

## Maintainer
Thin wrapper delegating address parsing, ABA/BAB detection, and segment highlight visualization to `2016/day07/shared` with `SSL_PROTOCOL_POLICY`. Never imports from `part1/`.
