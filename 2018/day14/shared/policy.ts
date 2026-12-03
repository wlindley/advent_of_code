import { recipesBeforeSequence, scoresAfterPractice } from './recipes';
import {
  DEFAULT_MAX_RECIPES,
  DEFAULT_WINDOW_SIZE,
  type ChocolateMode,
  type RecipeSpec,
} from './types';

export interface ChocolatePolicy {
  readonly mode: ChocolateMode;
  readonly label: string;
  solve(spec: RecipeSpec): string;
}

export const NEXT_TEN_POLICY: ChocolatePolicy = Object.freeze({
  mode: 'next-ten',
  label: 'Next 10 Scores (Part 1)',
  solve: (spec: RecipeSpec) => scoresAfterPractice(spec.practiceCount, DEFAULT_WINDOW_SIZE),
});

export const FIRST_MATCH_POLICY: ChocolatePolicy = Object.freeze({
  mode: 'first-match',
  label: 'First Match (Part 2)',
  solve: (spec: RecipeSpec) => String(recipesBeforeSequence(spec.toDigitsCopy(), DEFAULT_MAX_RECIPES)),
});
