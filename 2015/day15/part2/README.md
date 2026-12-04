# AoC 2015 Day 15 — Part 2: Science for Hungry People

## Consumer Guide
- `domain/solver.ts`: exports `solver = new CookieRecipeSolver(EXACT_500_CALORIES_POLICY, TOTAL_TEASPOONS)`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: binds `EXACT_500_CALORIES_POLICY` to `CookieRecipeVisualizer`.

## Maintainer Notes
- Thin wrapper delegating all ingredient parsing and weak-composition recipe search to `2015/day15/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
