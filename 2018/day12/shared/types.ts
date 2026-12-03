import { popcount32 } from '../../../shared/core';

export const DEFAULT_MAX_TRACE_STEPS = 250;
export const HISTORY_WINDOW_ROWS = 18;

export type SustainabilityMode = 'short-20' | 'long-50b';

const PLANT_CHAR_CODE = 35;

/** Immutable canonical generation of pots trimmed of leading and trailing empty pots. */
export class PotGeneration {
  readonly generation: bigint;
  readonly origin: bigint;
  readonly pattern: string;

  constructor(generation: bigint, origin: bigint, pattern: string) {
    this.generation = generation;
    this.origin = origin;
    this.pattern = pattern;
    Object.freeze(this);
  }

  /** Constructs a canonical PotGeneration by trimming leading/trailing '.' and adjusting origin. */
  static fromRaw(generation: bigint, origin: bigint, raw: string): PotGeneration {
    const first = raw.indexOf('#');
    if (first === -1) {
      return new PotGeneration(generation, 0n, '');
    }
    const last = raw.lastIndexOf('#');
    return new PotGeneration(generation, origin + BigInt(first), raw.slice(first, last + 1));
  }

  get isEmpty(): boolean {
    return this.pattern.length === 0;
  }

  get width(): number {
    return this.pattern.length;
  }

  get plantCount(): number {
    let count = 0;
    for (let i = 0; i < this.pattern.length; i += 1) {
      if (this.pattern.charCodeAt(i) === PLANT_CHAR_CODE) {
        count += 1;
      }
    }
    return count;
  }

  get potSum(): bigint {
    let sum = 0n;
    for (let i = 0; i < this.pattern.length; i += 1) {
      if (this.pattern.charCodeAt(i) === PLANT_CHAR_CODE) {
        sum += this.origin + BigInt(i);
      }
    }
    return sum;
  }
}

/** Immutable parsed tunnel configuration with 32-bit packed spread rule mask. */
export class TunnelConfig {
  readonly initial: PotGeneration;
  readonly ruleMask: number;

  constructor(initial: PotGeneration, ruleMask: number) {
    this.initial = initial;
    this.ruleMask = ruleMask >>> 0;
    Object.freeze(this);
  }

  get activeRuleCount(): number {
    return popcount32(this.ruleMask);
  }
}

export interface CycleDetection {
  readonly startGeneration: bigint;
  readonly detectedAtGeneration: bigint;
  readonly period: bigint;
  readonly shiftPerCycle: bigint;
}

export interface EvolutionResult {
  readonly finalState: PotGeneration;
  readonly cycle: CycleDetection | null;
}

export interface GardenTraceFrame {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly mode: SustainabilityMode;
  readonly state: PotGeneration;
  readonly history: readonly PotGeneration[];
  readonly cycle: CycleDetection | null;
  readonly jumpedToTarget: boolean;
}
