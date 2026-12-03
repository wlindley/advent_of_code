# 2018 Day 19 Part 1 — Go With The Flow

## Consumer Guide
- Exports `solver` (`2018/day19/part1/domain`) using `INITIAL_R0_ZERO_POLICY` (`r0 = 0`) to execute the 6-register `#ip`-bound program until halt and return `R0`.
- Exports `manifest` (`2018/day19/part1/index.ts`) with the official 7-instruction `#ip 0` example (`6`) and `Part1Visualizer`.

## Developer Architecture
- Thin wrapper delegating program parsing, wrist-device simulation, O(sqrt(N)) divisor-kernel fast-forwarding, tracing, and CPU SVG visualization to `2018/day19/shared/`.
- `domain/` contains zero React/DOM imports and `viz/` wraps `FlowVisualizer`.
