# 2018 Day 22 Part 2 — Mode Maze

## Consumer Documentation
- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Usage**: Provide `depth:` and `target:` to find the fewest minutes to reach the target with the torch equipped.

## Maintainer Documentation
- Thin wrapper over `2018/day22/shared` binding `FASTEST_RESCUE_POLICY` into `ModeMazeSolver` and `ModeMazeVisualizer`.
- Zero edits to `shared/` or `part1/`.
