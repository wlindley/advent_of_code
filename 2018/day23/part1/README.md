# 2018 Day 23 Part 1 — Experimental Emergency Teleportation

## Consumer Guide
- Exports `solver` (`2018/day23/part1/domain`) using `STRONGEST_RANGE_POLICY` to count nanobots within L1 range of the strongest nanobot.
- Exports `manifest` (`2018/day23/part1/index.ts`) with the 9-bot example (`7`) and `Part1Visualizer`.

## Developer Architecture
- Thin wrapper delegating parsing, L1 signal range evaluation, bounded wave tracing, and 3-plane orthographic Canvas 2D visualization to `2018/day23/shared/`.
- `domain/` contains pure TypeScript with zero React or DOM dependencies.
