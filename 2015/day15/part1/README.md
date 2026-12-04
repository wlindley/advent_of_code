# 2015 Day 15 Part 1 — Science for Hungry People

## User Documentation

Given per-teaspoon ingredient properties (`capacity`, `durability`, `flavor`, `texture`, `calories`), finds the 100-teaspoon allocation that maximizes the product of the four clamped non-calorie totals.

- **Example Input**: `Butterscotch` (`-1, -2, 6, 3, 8`) and `Cinnamon` (`2, 3, -2, -1, 3`) -> `44` tsp Butterscotch + `56` tsp Cinnamon = `62842880`.
- **Visualization**: Animated recipe optimization playback showing teaspoon ratio bars, clamped score factors, score progression sparkline, and an ingredient property breakdown table.

## Developer Documentation

- `domain/solver.ts`: exports `solver = new CookieRecipeSolver(ANY_CALORIES_POLICY, TOTAL_TEASPOONS)`.
- `viz/Part1Visualizer.tsx`: thin wrapper rendering `CookieRecipeVisualizer` with `ANY_CALORIES_POLICY` and `TOTAL_TEASPOONS`.
- `index.ts`: exports `manifest` (`PuzzlePartManifest`) for site discovery and CLI execution.
