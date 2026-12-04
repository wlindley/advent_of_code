import { describe, expect, it } from 'vitest';
import { Ingredient, evaluateRecipe, parseIngredients } from './ingredients';

const EXAMPLE_INPUT = [
  'Butterscotch: capacity -1, durability -2, flavor 6, texture 3, calories 8',
  'Cinnamon: capacity 2, durability 3, flavor -2, texture -1, calories 3',
].join('\n');

describe('Ingredient & recipe evaluation', () => {
  it('parses a single ingredient line into a frozen Ingredient value object', () => {
    const ing = Ingredient.parse(
      '  Butterscotch: capacity -1, durability -2, flavor 6, texture 3, calories 8  ',
    );
    expect(ing.name).toBe('Butterscotch');
    expect(ing.capacity).toBe(-1);
    expect(ing.durability).toBe(-2);
    expect(ing.flavor).toBe(6);
    expect(ing.texture).toBe(3);
    expect(ing.calories).toBe(8);
    expect(Object.isFrozen(ing)).toBe(true);
  });

  it('rejects malformed ingredient lines with a descriptive error', () => {
    expect(() => Ingredient.parse('Sugar: capacity 1, durability 2')).toThrow(
      /Invalid ingredient line/,
    );
  });

  it('parses multi-line ingredient input and ignores blank lines', () => {
    const ingredients = parseIngredients(`\n${EXAMPLE_INPUT}\n\n`);
    expect(ingredients).toHaveLength(2);
    expect(ingredients[0]!.name).toBe('Butterscotch');
    expect(ingredients[1]!.name).toBe('Cinnamon');
    expect(Object.isFrozen(ingredients)).toBe(true);
  });

  it('rejects empty input and duplicate ingredient names', () => {
    expect(() => parseIngredients('   \n\t ')).toThrow(/at least one ingredient/i);
    expect(() =>
      parseIngredients(
        [
          'Sugar: capacity 3, durability 0, flavor 0, texture -3, calories 2',
          'Sugar: capacity 1, durability 1, flavor 1, texture 1, calories 1',
        ].join('\n'),
      ),
    ).toThrow(/Duplicate ingredient name: Sugar/);
  });

  it('evaluates the AoC example recipes accurately', () => {
    const ingredients = parseIngredients(EXAMPLE_INPUT);
    const bestUnconstrained = evaluateRecipe(ingredients, [44, 56]);
    expect(bestUnconstrained.capacity).toBe(68);
    expect(bestUnconstrained.durability).toBe(80);
    expect(bestUnconstrained.flavor).toBe(152);
    expect(bestUnconstrained.texture).toBe(76);
    expect(bestUnconstrained.calories).toBe(520);
    expect(bestUnconstrained.score).toBe(62842880);
    expect(Object.isFrozen(bestUnconstrained)).toBe(true);

    const best500Cal = evaluateRecipe(ingredients, [40, 60]);
    expect(best500Cal.calories).toBe(500);
    expect(best500Cal.score).toBe(57600000);
  });

  it('clamps negative property sums to 0 resulting in a score of 0', () => {
    const ingredients = parseIngredients(EXAMPLE_INPUT);
    const negative = evaluateRecipe(ingredients, [90, 10]);
    expect(negative.capacity).toBe(0);
    expect(negative.durability).toBe(0);
    expect(negative.flavor).toBe(520);
    expect(negative.texture).toBe(260);
    expect(negative.score).toBe(0);
  });

  it('rejects mismatched amounts length in evaluateRecipe', () => {
    const ingredients = parseIngredients(EXAMPLE_INPUT);
    expect(() => evaluateRecipe(ingredients, [100])).toThrow(/Expected 2 amounts, got 1/);
  });
});
