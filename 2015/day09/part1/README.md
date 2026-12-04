# `2015/day09/part1` — All in a Single Night (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive complete-graph visualizer for Advent of Code 2015 Day 9 Part 1 (shortest open Hamiltonian path).

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2015 9 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `SHORTEST_ROUTE_OBJECTIVE` (`candidate < current`) to `RouteSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to `<RouteVisualizer>` with `SHORTEST_ROUTE_OBJECTIVE`.
