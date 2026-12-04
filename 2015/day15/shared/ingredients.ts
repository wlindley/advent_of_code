import type { IngredientSpec, RecipeEvaluation } from './types';

const INGREDIENT_PATTERN =
  /^([A-Za-z0-9_-]+):\s+capacity\s+(-?\d+),\s+durability\s+(-?\d+),\s+flavor\s+(-?\d+),\s+texture\s+(-?\d+),\s+calories\s+(-?\d+)$/;

/** Immutable value object representing a single cookie ingredient's per-teaspoon properties. */
export class Ingredient implements IngredientSpec {
  readonly name: string;
  readonly capacity: number;
  readonly durability: number;
  readonly flavor: number;
  readonly texture: number;
  readonly calories: number;

  constructor(spec: IngredientSpec) {
    this.name = spec.name;
    this.capacity = spec.capacity;
    this.durability = spec.durability;
    this.flavor = spec.flavor;
    this.texture = spec.texture;
    this.calories = spec.calories;
    Object.freeze(this);
  }

  /** Parses one ingredient specification line into a frozen Ingredient. */
  static parse(line: string): Ingredient {
    const match = INGREDIENT_PATTERN.exec(line.trim());
    if (match === null) {
      throw new Error(`Invalid ingredient line: ${line}`);
    }
    return new Ingredient({
      name: match[1]!,
      capacity: Number(match[2]),
      durability: Number(match[3]),
      flavor: Number(match[4]),
      texture: Number(match[5]),
      calories: Number(match[6]),
    });
  }
}

/** Parses newline-separated ingredient specifications, rejecting empty inputs or duplicate names. */
export function parseIngredients(input: string): readonly Ingredient[] {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new Error('Ingredient input must contain at least one ingredient');
  }
  const seen = new Set<string>();
  const ingredients: Ingredient[] = [];
  for (const line of lines) {
    const ingredient = Ingredient.parse(line);
    if (seen.has(ingredient.name)) {
      throw new Error(`Duplicate ingredient name: ${ingredient.name}`);
    }
    seen.add(ingredient.name);
    ingredients.push(ingredient);
  }
  return Object.freeze(ingredients);
}

/** Evaluates a cookie recipe by summing weighted properties, clamping the first four at 0, and multiplying. */
export function evaluateRecipe(
  ingredients: readonly Ingredient[],
  amounts: readonly number[],
): RecipeEvaluation {
  if (amounts.length !== ingredients.length) {
    throw new Error(`Expected ${ingredients.length} amounts, got ${amounts.length}`);
  }
  let rawCap = 0;
  let rawDur = 0;
  let rawFla = 0;
  let rawTex = 0;
  let calories = 0;
  for (let i = 0; i < ingredients.length; i += 1) {
    const ing = ingredients[i]!;
    const tsp = amounts[i]!;
    rawCap += ing.capacity * tsp;
    rawDur += ing.durability * tsp;
    rawFla += ing.flavor * tsp;
    rawTex += ing.texture * tsp;
    calories += ing.calories * tsp;
  }
  const capacity = Math.max(0, rawCap);
  const durability = Math.max(0, rawDur);
  const flavor = Math.max(0, rawFla);
  const texture = Math.max(0, rawTex);
  return Object.freeze({
    amounts: Object.freeze([...amounts]),
    capacity,
    durability,
    flavor,
    texture,
    calories,
    score: capacity * durability * flavor * texture,
  });
}
