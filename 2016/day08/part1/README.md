# 2016 Day 8 Part 1 — Two-Factor Authentication

## User Guide

Counts total lit pixels on a 50x6 LCD screen after executing a sequence of `rect AxB`, `rotate row y=A by B`, and `rotate column x=A by B` instructions.

- **Domain entrypoint**: `solver` in `domain/solver.ts` (`TwoFactorDisplaySolver(LIT_PIXEL_COUNT_POLICY, 50, 6)`).
- **Manifest**: `manifest` in `index.ts`, wired with `Part1Visualizer` (`TinyLcdVisualizer`).
- **CLI**: `npx tsx tools/aoc/cli.ts run 2016 8 1`.

## Developer Guide

- Thin Part 1 wrapper delegating all parsing, simulation, tracing, and visualization to `2016/day08/shared/`.
- `domain/index.ts` exports pure TypeScript `solver` without any React/DOM dependencies.
- `viz/Part1Visualizer.tsx` forwards `rawInput` and `solver` to `TinyLcdVisualizer`.
