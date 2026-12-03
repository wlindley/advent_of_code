import { AffineMap } from './affine';

export interface ShufflePolicy {
  readonly id: 'part1' | 'part2';
  readonly deckSize: bigint;
  readonly repetitions: bigint;
  readonly target: bigint;
  readonly metricLabel: string;
  evaluate(map: AffineMap): bigint;
  windowCenterPosition(map: AffineMap): bigint;
  trackedCardId(map: AffineMap): bigint;
}

export const DEFAULT_MAX_TRACE_STEPS = 120;

export const OFFICIAL_EXAMPLE_4 = [
  'deal into new stack',
  'cut -2',
  'deal with increment 7',
  'cut 8',
  'cut -4',
  'deal with increment 7',
  'cut 3',
  'deal with increment 9',
  'deal with increment 3',
  'cut -1',
].join('\n');

export const OFFICIAL_EXAMPLE_4_PART1_ANSWER = 1219n;

function validatePolicyParams(deckSize: bigint, repetitions: bigint, target: bigint): void {
  if (deckSize < 2n) {
    throw new RangeError(`Deck size must be at least 2, got ${deckSize}`);
  }
  if (repetitions < 1n) {
    throw new RangeError(`Repetitions must be positive, got ${repetitions}`);
  }
  if (target < 0n || target >= deckSize) {
    throw new RangeError(`Target ${target} must be in [0, ${deckSize - 1n}]`);
  }
}

function assertMapModulus(map: AffineMap, deckSize: bigint): void {
  if (map.modulus !== deckSize) {
    throw new RangeError(`Expected affine map mod ${deckSize}, got mod ${map.modulus}`);
  }
}

/** Tracks the final slot index of a specific card ID under forward composition. */
export class ForwardPositionPolicy implements ShufflePolicy {
  readonly id = 'part1' as const;
  readonly deckSize: bigint;
  readonly repetitions: bigint;
  readonly target: bigint;

  constructor(deckSize: bigint, repetitions: bigint, target: bigint) {
    validatePolicyParams(deckSize, repetitions, target);
    this.deckSize = deckSize;
    this.repetitions = repetitions;
    this.target = target;
    Object.freeze(this);
  }

  get metricLabel(): string {
    return `Card ${this.target} Position`;
  }

  evaluate(map: AffineMap): bigint {
    assertMapModulus(map, this.deckSize);
    return map.apply(this.target);
  }

  windowCenterPosition(map: AffineMap): bigint {
    return this.evaluate(map);
  }

  trackedCardId(map: AffineMap): bigint {
    assertMapModulus(map, this.deckSize);
    return this.target;
  }
}

/** Tracks which card ID lands at a fixed slot index by inverting the composed affine map. */
export class InverseCardPolicy implements ShufflePolicy {
  readonly id = 'part2' as const;
  readonly deckSize: bigint;
  readonly repetitions: bigint;
  readonly target: bigint;

  constructor(deckSize: bigint, repetitions: bigint, target: bigint) {
    validatePolicyParams(deckSize, repetitions, target);
    this.deckSize = deckSize;
    this.repetitions = repetitions;
    this.target = target;
    Object.freeze(this);
  }

  get metricLabel(): string {
    return `Card at Slot ${this.target}`;
  }

  evaluate(map: AffineMap): bigint {
    assertMapModulus(map, this.deckSize);
    return map.invert().apply(this.target);
  }

  windowCenterPosition(map: AffineMap): bigint {
    assertMapModulus(map, this.deckSize);
    return this.target;
  }

  trackedCardId(map: AffineMap): bigint {
    return this.evaluate(map);
  }
}

export const TRACK_CARD_2019_POLICY = new ForwardPositionPolicy(10_007n, 1n, 2019n);

export const CARD_AT_2020_POLICY = new InverseCardPolicy(119_315_717_514_047n, 101_741_582_076_661n, 2020n);
