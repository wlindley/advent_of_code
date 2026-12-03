# 2018 Day 14 Part 2 — Chocolate Charts

## Consumer Documentation
- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Usage**: Provide a target recipe digit string (preserving leading zeros) to count how many recipes precede its first appearance on the scoreboard.

## Maintainer Documentation
- Thin wrapper over `2018/day14/shared` binding `FIRST_MATCH_POLICY` into `ChocolateChartsSolver` and `ChocolateVisualizer`.
- Zero edits to `shared/` or `part1/`.
