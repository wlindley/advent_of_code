# 2015 Day 15 — Shared Cookie Recipe Model & Visualizer

## Consumer Documentation

Provides the immutable ingredient domain model, recipe evaluator, simplex composition optimizer, calorie policies, and interactive Canvas 2D visualizer for AoC 2015 Day 15 ("Science for Hungry People").

### Public Exports (`shared/index.ts`)
- `Ingredient`: parses an ingredient specification line into an immutable frozen value object.
- `parseIngredients(input)`: parses newline-separated specifications into a frozen `Ingredient[]`, rejecting empty input and duplicate names.
- `evaluateRecipe(ingredients, amounts)`: computes clamped property sums (`capacity`, `durability`, `flavor`, `texture`), total `calories`, and `score`.
- `ANY_CALORIES_POLICY` / `EXACT_500_CALORIES_POLICY`: `CaloriePolicy` strategies for Part 1 (unconstrained) and Part 2 (`500` calories).
- `optimizeCookieRecipe(...)`: exhaustive weak-composition search tracking the highest-scoring recipe and improvement milestones.
- `CookieRecipeSolver`: `PuzzleSolver<string, string, RecipeTraceStep>` parameterized by `CaloriePolicy` and teaspoon budget.

### UI Components (`shared/viz/`)
- `CookieRecipeVisualizer`: interactive playback UI using `usePlayback`, `PlaybackControls`, `RecipeCanvas`, summary metric tiles, and an ingredient/property table.
- `RecipeCanvas`: HiDPI Canvas 2D chart displaying teaspoon allocations, score-factor bars, and a score progression sparkline.

## Maintainer Documentation

- **Pure Domain / UI Split**: `shared/index.ts` is 100% pure TypeScript with zero React or DOM imports; `shared/viz/` imports only from `../index` and `../../../../shared/viz`.
- **Simplex Traversal**: `searchCompositions` carries running property sums and reuses a single mutable `Int32Array` during traversal, freezing snapshots only on score improvements.
- **Fallback Behavior**: If no composition satisfies `policy`, `optimizeCookieRecipe` returns a zero-score fallback evaluation (and one fallback trace step when recording improvements).
