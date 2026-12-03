# 2019 Day 24 Part 1 — Planet of Discord

## Consumer Guide

- **Solver**: `2019/day24/part1/domain/solver.ts` exports `solver` (`PlanetOfDiscordSolver` configured with `FLAT_REPEAT_POLICY`), parsing a 5×5 Eris grid and returning the biodiversity rating of the first repeated layout.
- **Manifest & Visualizer**: `2019/day24/part1/index.ts` registers the `PuzzlePartManifest` (`exampleAnswer: '2129920'`) paired with `Part1Visualizer`, rendering the 5×5 grid with per-cell power-of-2 biodiversity weights.

## Maintainer Notes

- Thin specialization layer over `2019/day24/shared` (`FLAT_REPEAT_POLICY`), keeping domain logic, neighbor bitmasks, and shared visualization components completely decoupled from Part 1 wiring.
