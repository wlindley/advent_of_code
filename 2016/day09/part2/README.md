# AoC 2016 Day 9 Part 2 — Explosives in Cyberspace

## Consumer
Exports `manifest` (`index.ts`), `solver` (`domain/solver.ts`), and `Part2Visualizer` (`viz/Part2Visualizer.tsx`). Computes exact `bigint` decompressed stream length under recursive version-two marker rules.

## Maintainer
Thin wrapper delegating stream parsing, recursive marker length measurement, and playback visualization to `2016/day09/shared` with `V2_RECURSIVE_POLICY`. Never imports from `part1/`.
