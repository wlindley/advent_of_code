# 2018 Day 13 Part 2 — Mine Cart Madness

## Consumer Documentation
- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Usage**: Provide an ASCII mine-cart track layout to compute the `X,Y` position of the final surviving cart after all other pairs crash and are removed.

## Maintainer Documentation
- Thin wrapper over `2018/day13/shared` binding `LAST_SURVIVOR_POLICY` into `MineCartSolver` and `MineCartVisualizer`.
- Zero edits to `shared/` or `part1/`.
