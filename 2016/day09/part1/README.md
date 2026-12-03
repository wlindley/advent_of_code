# 2016 Day 9 Part 1 — Explosives in Cyberspace

## User Guide

Computes the exact decompressed length of a compressed character stream under v1 rules, where `(AxB)` markers copy the next `A` characters `B` times without recursively expanding nested markers.

- **Domain entrypoint**: `solver` in `domain/solver.ts` (`new DecompressionSolver(V1_FLAT_POLICY)`).
- **Manifest**: `manifest` in `index.ts`, wired with `Part1Visualizer` (`DecompressionVisualizer`).
- **CLI**: `npx tsx tools/aoc/cli.ts run 2016 9 1`.

## Developer Guide

- Thin Part 1 wrapper delegating all parsing, length measurement, tracing, and visualization to `2016/day09/shared/`.
- `domain/index.ts` exports pure TypeScript `solver` without any React/DOM dependencies.
- `viz/Part1Visualizer.tsx` forwards `rawInput` and `solver` to `DecompressionVisualizer`.
