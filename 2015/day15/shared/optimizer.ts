import {
  sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions,
} from '../../../shared/core';
import { Ingredient, parseIngredients } from './ingredients';
import {
  DEFAULT_MAX_TRACE_STEPS, TARGET_CALORIES,
  type CaloriePolicy, type RecipeEvaluation, type RecipeTraceStep,
} from './types';

export const ANY_CALORIES_POLICY: CaloriePolicy = Object.freeze({
  mode: 'part1',
  label: 'Unconstrained Calories',
  targetCalories: null,
  accepts: () => true,
});

export const EXACT_500_CALORIES_POLICY: CaloriePolicy = Object.freeze({
  mode: 'part2',
  label: 'Exact 500 Calories',
  targetCalories: TARGET_CALORIES,
  accepts: (calories: number) => calories === TARGET_CALORIES,
});

export interface OptimizationResult {
  readonly best: RecipeEvaluation;
  readonly totalCompositions: number;
  readonly improvements: readonly RecipeTraceStep[];
}

interface SearchState {
  readonly ingredients: readonly Ingredient[];
  readonly ingredientNames: readonly string[];
  readonly policy: CaloriePolicy;
  readonly totalCompositions: number;
  readonly recordImprovements: boolean;
  readonly amounts: Int32Array;
  recipesTested: number;
  best: RecipeEvaluation | null;
  readonly improvements: RecipeTraceStep[];
}

function countCompositions(totalTeaspoons: number, ingredientCount: number): number {
  const n = totalTeaspoons + ingredientCount - 1;
  const k = ingredientCount - 1;
  let result = 1;
  for (let i = 0; i < k; i += 1) result = (result * (n - i)) / (i + 1);
  return result;
}

function assertValidInputs(ingredients: readonly Ingredient[], totalTeaspoons: number): void {
  if (ingredients.length === 0) throw new Error('At least one ingredient is required');
  if (!Number.isInteger(totalTeaspoons) || totalTeaspoons < 0) {
    throw new RangeError(`totalTeaspoons must be a non-negative integer, got ${totalTeaspoons}`);
  }
}

function pushTraceStep(state: SearchState, evaluation: RecipeEvaluation): void {
  state.improvements.push(
    Object.freeze({
      stepIndex: state.improvements.length,
      recipesTested: state.recipesTested,
      totalCompositions: state.totalCompositions,
      evaluation,
      ingredientNames: state.ingredientNames,
    }),
  );
}

function recordLeaf(
  state: SearchState, idx: number, rem: number,
  cap: number, dur: number, fla: number, tex: number, cal: number,
): void {
  const ing = state.ingredients[idx]!;
  state.amounts[idx] = rem;
  state.recipesTested += 1;
  const calories = cal + rem * ing.calories;
  if (!state.policy.accepts(calories)) return;
  const capacity = Math.max(0, cap + rem * ing.capacity);
  const durability = Math.max(0, dur + rem * ing.durability);
  const flavor = Math.max(0, fla + rem * ing.flavor);
  const texture = Math.max(0, tex + rem * ing.texture);
  const score = capacity * durability * flavor * texture;
  if (state.best !== null && score <= state.best.score) return;
  const evaluation: RecipeEvaluation = Object.freeze({
    amounts: Object.freeze(Array.from(state.amounts)),
    capacity, durability, flavor, texture, calories, score,
  });
  state.best = evaluation;
  if (state.recordImprovements) pushTraceStep(state, evaluation);
}

function searchCompositions(
  state: SearchState, idx: number, rem: number,
  cap: number, dur: number, fla: number, tex: number, cal: number,
): void {
  if (idx === state.ingredients.length - 1) {
    recordLeaf(state, idx, rem, cap, dur, fla, tex, cal);
    return;
  }
  const ing = state.ingredients[idx]!;
  for (let tsp = 0; tsp <= rem; tsp += 1) {
    state.amounts[idx] = tsp;
    searchCompositions(
      state, idx + 1, rem - tsp,
      cap + tsp * ing.capacity, dur + tsp * ing.durability,
      fla + tsp * ing.flavor, tex + tsp * ing.texture, cal + tsp * ing.calories,
    );
  }
}

function buildFallbackEvaluation(ingredientCount: number): RecipeEvaluation {
  return Object.freeze({
    amounts: Object.freeze(new Array<number>(ingredientCount).fill(0)),
    capacity: 0, durability: 0, flavor: 0, texture: 0, calories: 0, score: 0,
  });
}

/** Exhaustively searches all teaspoon compositions totaling `totalTeaspoons` under `policy`. */
export function optimizeCookieRecipe(
  ingredients: readonly Ingredient[],
  totalTeaspoons: number,
  policy: CaloriePolicy,
  recordImprovements: boolean,
): OptimizationResult {
  assertValidInputs(ingredients, totalTeaspoons);
  const state: SearchState = {
    ingredients,
    ingredientNames: Object.freeze(ingredients.map((ing) => ing.name)),
    policy,
    totalCompositions: countCompositions(totalTeaspoons, ingredients.length),
    recordImprovements,
    amounts: new Int32Array(ingredients.length),
    recipesTested: 0,
    best: null,
    improvements: [],
  };
  searchCompositions(state, 0, totalTeaspoons, 0, 0, 0, 0, 0);
  if (state.best === null) {
    state.best = buildFallbackEvaluation(ingredients.length);
    if (recordImprovements) pushTraceStep(state, state.best);
  }
  return Object.freeze({
    best: state.best,
    totalCompositions: state.recipesTested,
    improvements: Object.freeze(state.improvements),
  });
}

/** Shared AoC 2015 Day 15 solver parameterized by a CaloriePolicy and teaspoon budget. */
export class CookieRecipeSolver implements Required<PuzzleSolver<string, string, RecipeTraceStep>> {
  constructor(readonly policy: CaloriePolicy, readonly totalTeaspoons: number) {
    if (!Number.isInteger(totalTeaspoons) || totalTeaspoons < 0) {
      throw new RangeError(`totalTeaspoons must be a non-negative integer, got ${totalTeaspoons}`);
    }
    Object.freeze(this);
  }

  parse(raw: string): string {
    return raw;
  }

  solve(input: string): string {
    const ingredients = parseIngredients(input);
    return String(optimizeCookieRecipe(ingredients, this.totalTeaspoons, this.policy, false).best.score);
  }

  trace(input: string, options?: TraceOptions): readonly RecipeTraceStep[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const ingredients = parseIngredients(input);
    const { improvements } = optimizeCookieRecipe(ingredients, this.totalTeaspoons, this.policy, true);
    const sampled = sampleTraceIndices(improvements.length, limit);
    return Object.freeze(sampled.map((idx, stepIndex) => Object.freeze({ ...improvements[idx]!, stepIndex })));
  }
}
