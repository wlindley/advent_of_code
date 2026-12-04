# Advent of Code 2015 — Day 6, Part 2: Probably a Fire Hazard

## Consumer Overview

Applies Ancient Nordic Elvish brightness controls (`turn on`: `+1`, `turn off`: `-1` min `0`, `toggle`: `+2`) across the 1000×1000 light grid and sums the final brightness.

- **Entrypoint**: `manifest` in [`index.ts`](./index.ts)
- **Solver**: `solver` in [`domain/solver.ts`](./domain/solver.ts) (`new LightGridSolver(BRIGHTNESS_LIGHT_POLICY, GRID_SIZE)`)
- **Visualizer**: `Part2Visualizer` in [`viz/Part2Visualizer.tsx`](./viz/Part2Visualizer.tsx)

## Maintainer Notes

Thin configuration wrapper over [`../../shared`](../shared/README.md) binding `BRIGHTNESS_LIGHT_POLICY` with zero Part 1 imports and zero edits to shared grid or canvas code.
