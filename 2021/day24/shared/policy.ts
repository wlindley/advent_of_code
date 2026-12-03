export type ModelPolicyId = 'max' | 'min';

export interface DigitPair {
  readonly pushDigit: number;
  readonly popDigit: number;
}

export interface ModelNumberPolicy {
  readonly id: ModelPolicyId;
  readonly label: string;
  choosePair(delta: number): DigitPair;
}

function validateDelta(delta: number): number {
  if (!Number.isInteger(delta) || delta < -8 || delta > 8) {
    throw new RangeError(`Constraint delta must be an integer in [-8, 8], got ${delta}`);
  }
  return delta;
}

/** Policy selecting the largest 14-digit model number (Part 1). */
export const MAX_MODEL_POLICY: ModelNumberPolicy = Object.freeze({
  id: 'max',
  label: 'Largest Model Number (Part 1)',
  choosePair(delta: number): DigitPair {
    const d = validateDelta(delta);
    const pushDigit = Math.min(9, 9 - d);
    return Object.freeze({ pushDigit, popDigit: pushDigit + d });
  },
});

/** Policy selecting the smallest 14-digit model number (Part 2). */
export const MIN_MODEL_POLICY: ModelNumberPolicy = Object.freeze({
  id: 'min',
  label: 'Smallest Model Number (Part 2)',
  choosePair(delta: number): DigitPair {
    const d = validateDelta(delta);
    const pushDigit = Math.max(1, 1 - d);
    return Object.freeze({ pushDigit, popDigit: pushDigit + d });
  },
});
