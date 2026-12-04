import { describe, expect, it } from 'vitest';
import { Ingredient, parseIngredients } from './ingredients';
import {
  ANY_CALORIES_POLICY,
  CookieRecipeSolver,
  EXACT_500_CALORIES_POLICY,
  optimizeCookieRecipe,
} from './optimizer';
import { TOTAL_TEASPOONS } from './types';

const EXAMPLE_INPUT = [
  'Butterscotch: capacity -1, durability -2, flavor 6, texture 3, calories 8',
  'Cinnamon: capacity 2, durability 3, flavor -2, texture -1, calories 3',
].join('\n');

const THREE_INGREDIENT_INPUT = [
  'Frosting: capacity 4, durability -2, flavor 0, texture 0, calories 5',
  'Candy: capacity 0, durability 5, flavor -1, texture 0, calories 8',
  'Sugar: capacity -1, durability 0, flavor 5, texture 2, calories 3',
].join('\n');

describe('Cookie recipe optimizer & CookieRecipeSolver', () => {
  it('solves the 2-ingredient AoC example for Part 1 and Part 2 policies', () => {
    const part1 = new CookieRecipeSolver(ANY_CALORIES_POLICY, TOTAL_TEASPOONS);
    const part2 = new CookieRecipeSolver(EXACT_500_CALORIES_POLICY, TOTAL_TEASPOONS);
    expect(part1.solve(part1.parse(EXAMPLE_INPUT))).toBe('62842880');
    expect(part2.solve(part2.parse(EXAMPLE_INPUT))).toBe('57600000');
  });

  it('handles 1-ingredient recipes and 3-ingredient synthetic recipes', () => {
    const single = [Ingredient.parse('Solo: capacity 2, durability 3, flavor 4, texture 5, calories 5')];
    const singleResult = optimizeCookieRecipe(single, 10, ANY_CALORIES_POLICY, true);
    expect(singleResult.totalCompositions).toBe(1);
    expect(singleResult.best.amounts).toEqual([10]);
    expect(singleResult.best.score).toBe(20 * 30 * 40 * 50);
    expect(singleResult.improvements).toHaveLength(1);

    const three = parseIngredients(THREE_INGREDIENT_INPUT);
    const threeResult = optimizeCookieRecipe(three, 12, ANY_CALORIES_POLICY, false);
    expect(threeResult.totalCompositions).toBe((14 * 13) / 2);
    expect(threeResult.best.amounts.reduce((a, b) => a + b, 0)).toBe(12);
    expect(threeResult.best.score).toBeGreaterThan(0);
    expect(threeResult.improvements).toHaveLength(0);
  });

  it('returns zero-score fallback and 1 fallback trace step when no recipe satisfies policy', () => {
    const impossible = [
      Ingredient.parse('Light: capacity 2, durability 2, flavor 2, texture 2, calories 1'),
    ];
    const noTrace = optimizeCookieRecipe(impossible, 10, EXACT_500_CALORIES_POLICY, false);
    expect(noTrace.best.score).toBe(0);
    expect(noTrace.best.amounts).toEqual([0]);
    expect(noTrace.improvements).toHaveLength(0);

    const solver = new CookieRecipeSolver(EXACT_500_CALORIES_POLICY, 10);
    const trace = solver.trace('Light: capacity 2, durability 2, flavor 2, texture 2, calories 1');
    expect(trace).toHaveLength(1);
    expect(trace[0]!.evaluation.score).toBe(0);
    expect(trace[0]!.recipesTested).toBe(1);
  });

  it('samples improvement milestones cleanly via trace(input, { maxSteps })', () => {
    const solver = new CookieRecipeSolver(ANY_CALORIES_POLICY, TOTAL_TEASPOONS);
    const parsed = solver.parse(EXAMPLE_INPUT);
    const fullTrace = solver.trace(parsed);
    expect(fullTrace.length).toBeGreaterThan(2);
    expect(fullTrace[fullTrace.length - 1]!.evaluation.score).toBe(62842880);

    const bounded = solver.trace(parsed, { maxSteps: 3 });
    expect(bounded).toHaveLength(3);
    expect(bounded[0]!.stepIndex).toBe(0);
    expect(bounded[2]!.stepIndex).toBe(2);
    expect(bounded[2]!.evaluation.score).toBe(62842880);
  });

  it('rejects invalid ingredient lists, totalTeaspoons, and maxSteps', () => {
    const parsed = parseIngredients(EXAMPLE_INPUT);
    expect(() => optimizeCookieRecipe([], 100, ANY_CALORIES_POLICY, false)).toThrow(
      /At least one ingredient/,
    );
    expect(() => optimizeCookieRecipe(parsed, -1, ANY_CALORIES_POLICY, false)).toThrow(
      /non-negative integer/,
    );
    expect(() => optimizeCookieRecipe(parsed, 1.5, ANY_CALORIES_POLICY, false)).toThrow(
      /non-negative integer/,
    );
    expect(() => new CookieRecipeSolver(ANY_CALORIES_POLICY, -5)).toThrow(/non-negative integer/);

    const solver = new CookieRecipeSolver(ANY_CALORIES_POLICY, 10);
    expect(() => solver.trace(EXAMPLE_INPUT, { maxSteps: 0 })).toThrow(/positive integer/);
  });
});
