# 2019 Day 24 Part 2 — Planet of Discord (Recursive Folded Eris Grids)

## Consumer Documentation

Simulates 200 minutes of the bug automaton across an infinite stack of recursively folded 5×5 Eris grids (where center tile `(2, 2)` is a portal to depth `d + 1` and outer edges touch depth `d - 1`) and returns the total bug count across all active depths.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.

## Maintainer Documentation

- **Architecture**: Zero-churn thin composition binding `RECURSIVE_200_POLICY` from `2019/day24/shared` into `PlanetOfDiscordSolver` and `ErisVisualizer`, with zero edits to `shared/` or `part1/`.
