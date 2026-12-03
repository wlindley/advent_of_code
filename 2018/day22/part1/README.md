# 2018 Day 22 Part 1 — Mode Maze

## Consumer Guide
- Exports `solver` (`2018/day22/part1/domain`) using `RISK_LEVEL_POLICY` to return the total geological risk level in `[0, targetX] x [0, targetY]`.
- Exports `manifest` (`2018/day22/part1/index.ts`) with the `510 / 10,10` example (`114`) and `Part1Visualizer`.

## Developer Architecture
- Thin wrapper delegating parsing, geological DP, tracing, and HiDPI Canvas 2D visualization to `2018/day22/shared/`.
- `domain/` has zero React/DOM imports and `viz/` wraps `ModeMazeVisualizer`.
