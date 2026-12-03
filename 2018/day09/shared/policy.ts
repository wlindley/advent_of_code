import { PART1_MULTIPLIER, PART2_MULTIPLIER, type MarbleMode } from './types';

export interface MarblePolicy {
  readonly id: MarbleMode;
  readonly label: string;
  readonly multiplier: number;
}

/** Part 1 policy: standard marble count (1x). */
export const STANDARD_MARBLE_POLICY: MarblePolicy = Object.freeze({
  id: 'standard',
  label: 'Standard (1x)',
  multiplier: PART1_MULTIPLIER,
});

/** Part 2 policy: scaled marble count (100x). */
export const HUNDRED_X_MARBLE_POLICY: MarblePolicy = Object.freeze({
  id: 'hundred-x',
  label: '100x Marbles',
  multiplier: PART2_MULTIPLIER,
});
