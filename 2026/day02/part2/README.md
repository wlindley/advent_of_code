# 2026 Day 2 Part 2 — Fulminating Farmland

## Consumer Guide
- **Domain entrypoint**: `domain/index.ts` exports `solver` and `rearrangeFarthestFirst`.
- **Manifest**: `index.ts` exports `manifest` (`exampleInput: 'rybryb'`, `exampleAnswer: '32'`).
- **CLI**: `npm run aoc -- run 2026 2 2`.

## Maintainer Guide
- Reuses `2026/day02/shared/` (`CANONICAL_RAINBOW_TRACK`, `FORWARD_NEXT_COLOR_RULE`, `simulateRobot`, `traceRobot`, `WaypointTrackVisualizer`) with zero imports from `part1/`.
