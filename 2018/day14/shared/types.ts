export const DEFAULT_WINDOW_SIZE = 10;
export const DEFAULT_MAX_RECIPES = 50_000_000;
export const DEFAULT_MAX_TRACE_STEPS = 120;

export type ChocolateMode = 'next-ten' | 'first-match';

/** Immutable parsed recipe specification preserving leading zeros for Part 2 sequence matching. */
export class RecipeSpec {
  readonly digitsText: string;

  constructor(digitsText: string) {
    this.digitsText = digitsText;
    Object.freeze(this);
  }

  get practiceCount(): number {
    return Number(this.digitsText);
  }

  get digitCount(): number {
    return this.digitsText.length;
  }

  toDigitsCopy(): Uint8Array {
    const digits = new Uint8Array(this.digitsText.length);
    for (let i = 0; i < this.digitsText.length; i += 1) {
      digits[i] = this.digitsText.charCodeAt(i) - 48;
    }
    return digits;
  }
}

export interface RecipeTraceFrame {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly round: number;
  readonly mode: ChocolateMode;
  readonly recipeCount: number;
  readonly elf1: number;
  readonly elf2: number;
  readonly windowStart: number;
  readonly windowDigits: readonly number[];
  readonly highlightStart: number | null;
  readonly highlightLength: number;
  readonly answerSoFar: string | null;
}
