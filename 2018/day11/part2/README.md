# 2018 Day 11 Part 2 — Chronal Charge

## Consumer Documentation
- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Usage**: Provide a single grid serial number integer to compute `X,Y,size` for the maximum-power square of any size (`1..300`).

## Maintainer Documentation
- Thin wrapper over `2018/day11/shared` binding `ANY_SIZE_POLICY` into `ChronalChargeSolver` and `ChargeVisualizer`.
- Zero duplication of summed-area table construction, power formula, or HiDPI canvas visualization.
