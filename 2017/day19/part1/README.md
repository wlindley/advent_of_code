# 2017 Day 19 Part 1 — A Series of Tubes

## User / Consumer Guide

Solves AoC 2017 Day 19 Part 1 by following the packet route from the unique `|` on row `0` heading downward, turning 90 degrees at `+` corners, crossing perpendicular `|`/`-` segments straight, and collecting uppercase letters `A..Z` in traversal order.

- **Example answer**: `ABCDEF`
- **Solver entrypoint**: `domain/solver.ts` (`export const solver = new TubesSolver(LETTERS_POLICY)`)
- **Manifest**: `index.ts` (`manifest` auto-discovered by the site and CLI)

## Developer / Maintainer Notes

- Thin wrapper over `2017/day19/shared/` (`TubesSolver`, `LETTERS_POLICY`, `TubeVisualizer`).
- `Part1Visualizer` delegates rendering and playback directly to `TubeVisualizer` with zero domain logic in React components.
