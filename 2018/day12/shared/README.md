# 2018 Day 12 Shared Subterranean Sustainability Domain

## Consumer Guide

- **`parseTunnelConfig(raw)`**: Parses and validates the initial pot row (`initial state: ...`) and 5-pot spread rules (`LLCRR => N`), packing active rules into a 32-bit bitmask inside an immutable `TunnelConfig`.
- **`stepGeneration(state, ruleMask)` / `evolveGenerations(config, target, maxSteps)`**: Evolves canonical trimmed `PotGeneration` values (`bigint` generation and origin) using a sliding 5-bit window and canonical-pattern cycle detection for glider/oscillator extrapolation.
- **`SubterraneanSolver` & Policies**: `TWENTY_GENERATIONS_POLICY` (Part 1, `20n`) and `FIFTY_BILLION_GENERATIONS_POLICY` (Part 2, `50_000_000_000n`), returning the decimal string of `potSum`.

## Maintainer Guide

- Pure TypeScript modules (`types.ts`, `parser.ts`, `automaton.ts`, `policy.ts`, `solver.ts`, `index.ts`) have zero React/DOM imports and never import from `viz/`.
- `PotGeneration` freezes its instance and computes `isEmpty`, `width`, `plantCount`, and `potSum` dynamically without stored derived state; `TunnelConfig.activeRuleCount` uses `popcount32` from `shared/core`.
- `traceEvolution` bounds frames to `<= maxSteps` via `sampleTraceIndices`, supplying a sliding history window for the space-time SVG visualizer (`viz/GardenSpaceTimeSvg.tsx`, `viz/GardenVisualizer.tsx`).
