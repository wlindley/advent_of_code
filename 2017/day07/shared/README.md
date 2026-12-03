# `2017/day07/shared` — Recursive Circus Domain & Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode visualizer for Advent of Code 2017 Day 7 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `parseTowerSpecs`, `buildTowerIndex`, `findBottomProgram`, `findBalanceFix`, `BOTTOM_PROGRAM_POLICY`, `BALANCED_WEIGHT_POLICY`, `RecursiveCircusSolver`, and frozen trace/model types. Contains zero React/DOM imports.
- `viz/TowerVisualizer.tsx` & `viz/TowerDiscView.tsx`: shared interactive tower-balance visualizer parameterized by `RecursiveCircusSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 48` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: `DEFAULT_MAX_TRACE_STEPS`, `TowerMode`, `ProgramSpec`, `DiscChildSummary`, `BalanceFix`, and `TowerTraceFrame`.
- `parser.ts`: `parseTowerSpecs` validates strict line syntax, positive safe integer weights, and unique names, returning frozen `ProgramSpec[]`.
- `tower.ts`: iterative BFS + post-order `buildTowerIndex` (rejecting unknown children, multi-parent nodes, multiple/zero roots, and detached cycles), `findBottomProgram`, `findBalanceFix` (supporting both `>= 3` child outlier detection and 2-child subtree descent), and policy-parameterized `RecursiveCircusSolver`.
