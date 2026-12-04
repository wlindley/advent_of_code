export const TOTAL_TEASPOONS = 100;
export const TARGET_CALORIES = 500;
export const DEFAULT_MAX_TRACE_STEPS = 120;

export interface IngredientSpec {
  readonly name: string;
  readonly capacity: number;
  readonly durability: number;
  readonly flavor: number;
  readonly texture: number;
  readonly calories: number;
}

export interface RecipeEvaluation {
  readonly amounts: readonly number[];
  readonly capacity: number;
  readonly durability: number;
  readonly flavor: number;
  readonly texture: number;
  readonly calories: number;
  readonly score: number;
}

export interface CaloriePolicy {
  readonly mode: 'part1' | 'part2';
  readonly label: string;
  readonly targetCalories: number | null;
  accepts(calories: number): boolean;
}

export interface RecipeTraceStep {
  readonly stepIndex: number;
  readonly recipesTested: number;
  readonly totalCompositions: number;
  readonly evaluation: RecipeEvaluation;
  readonly ingredientNames: readonly string[];
}
