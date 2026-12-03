# AoC 2018 Day 14 — Shared Chocolate Charts Domain & Visualizer

## User Documentation
Provides the reusable recipe scoreboard parser, hot-chocolate digit simulation, polymorphic stopping policies, and interactive scoreboard ribbon visualizer for Advent of Code 2018 Day 14 ("Chocolate Charts").

### Public API (`2018/day14/shared/index.ts`)
- `parseRecipeSpec(raw)`: parses a non-negative ASCII digit sequence while preserving leading zeros (`digitsText`) and exposing `practiceCount`, `digitCount`, and `toDigitsCopy()`.
- `scoresAfterPractice(practiceCount, windowSize)`: preallocates a `Uint8Array` and computes the `windowSize` recipe scores immediately after `practiceCount` recipes.
- `recipesBeforeSequence(targetDigits, maxRecipes)`: uses a growable `Uint8Array` and checks after every individual appended digit (including both digits of two-digit sums) to return the count of recipes to the left of `targetDigits`.
- `traceRecipes(spec, mode, maxSteps)`: produces uniformly sampled local-window `RecipeTraceFrame` snapshots bounded by `maxSteps`.
- `ChocolateChartsSolver`: `PuzzleSolver<RecipeSpec, string, RecipeTraceFrame>` parameterized by `ChocolatePolicy` (`NEXT_TEN_POLICY`, `FIRST_MATCH_POLICY`).
- `shared/viz/ChocolateVisualizer.tsx` & `ChocolateTapeSvg.tsx`: interactive scoreboard playback visualizer over light-mode CSS tokens.

## Developer Documentation
- **Strict DAG**: `shared/index.ts` is pure TypeScript with zero `viz/` or React imports.
- **Immutability**: `RecipeSpec`, policies, `ChocolateChartsSolver`, and trace frames are `Object.freeze`d; `Uint8Array` scoreboards remain un-frozen and encapsulated inside `recipes.ts`.
- **Single-Digit Match Invariant**: When `sum >= 10` appends `1` and `sum - 10`, suffix matching runs immediately after appending `1` and again after appending `sum - 10` so sequences ending on `1` are never skipped.
