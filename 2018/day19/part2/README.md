# 2018 Day 19 Part 2 — Go With The Flow

## Consumer Documentation
- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Usage**: Provide a `#ip`-bound 6-register wrist-device program to compute the halted value of register `0` when starting with `R0 = 1`.

## Maintainer Documentation
- Thin wrapper over `2018/day19/shared` binding `INITIAL_R0_ONE_POLICY` into `FlowSolver` and `FlowVisualizer`.
- Zero edits to `2018/shared/wristDevice`, `2018/day19/shared/`, or `part1/`.
