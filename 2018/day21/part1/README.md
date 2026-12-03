# 2018 Day 21 Part 1 — Chronal Conversion

## Consumer Guide
- Exports `solver` (`2018/day21/part1/domain`) using `FEWEST_STEPS_POLICY` to find the first halt-comparison candidate in `compareReg` that halts the 6-register `#ip` program in the fewest steps.
- Exports `manifest` (`2018/day21/part1/index.ts`) with a synthetic 31-instruction `#ip 4` example (`15`) and `Part1Visualizer`.

## Developer Architecture
- Thin wrapper delegating program parsing, structural halt-check & floor-division loop detection, VM execution, bounded tracing, and SVG visualization to `2018/day21/shared/`.
- `domain/` contains zero React/DOM imports and `viz/` wraps `ConversionVisualizer`.
