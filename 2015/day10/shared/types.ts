/** Conway's constant (asymptotic per-round length growth ratio for Look-and-Say). */
export const CONWAY_CONSTANT = 1.303577269034296;

/** Maximum number of leading digits materialized for UI preview ribbons. */
export const PREVIEW_LIMIT = 48;

/** Digit frequency summary for one Look-and-Say generation. */
export interface DigitBreakdown {
  readonly ones: number;
  readonly twos: number;
  readonly threes: number;
  readonly others: number;
}

/** Immutable snapshot of a single Look-and-Say generation. */
export interface LookAndSayStep {
  readonly stepIndex: number;
  readonly round: number;
  readonly totalRounds: number;
  readonly length: number;
  readonly growthRatio: number | null;
  readonly digits: DigitBreakdown;
  readonly prefixPreview: string;
  readonly truncated: boolean;
}

/** Complete bounded Look-and-Say run summary across rounds `0..rounds`. */
export interface LookAndSayResult {
  readonly finalLength: number;
  readonly rounds: number;
  readonly steps: readonly LookAndSayStep[];
}
