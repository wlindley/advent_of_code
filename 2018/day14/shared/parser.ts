import { RecipeSpec } from './types';

/** Parses a single non-negative ASCII digit string while preserving leading zeros. */
export function parseRecipeSpec(raw: string): RecipeSpec {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    throw new SyntaxError(`Expected non-empty ASCII digits, got "${trimmed}"`);
  }
  const numeric = Number(trimmed);
  if (!Number.isSafeInteger(numeric)) {
    throw new RangeError(`Recipe count exceeds safe integer range: "${trimmed}"`);
  }
  return new RecipeSpec(trimmed);
}
