/** Maximum circle size simulated step-by-step before switching to analytic reduction frames. */
export const MAX_SIMULATION_ELVES = 48;

/** Default upper bound on emitted trace frames. */
export const DEFAULT_MAX_TRACE_STEPS = 200;

/** Parsed puzzle input specifying the 1-indexed Elf circle size `N >= 1`. */
export interface JosephusInput {
  readonly elfCount: number;
}

/** One algebraic reduction step used to visualize large circles (`N > MAX_SIMULATION_ELVES`). */
export interface JosephusReductionStep {
  readonly label: string;
  readonly formula: string;
  readonly activeCount: number;
  readonly highlightElf: number;
  readonly eliminatedFraction: number;
}

/** Strategy defining stealing order, closed-form solver, and analytic reduction breakdown. */
export interface JosephusPolicy {
  readonly id: 'left' | 'across';
  readonly label: string;
  readonly baseRadix: 2 | 3;
  solve(elfCount: number): number;
  targetOffset(remainingCount: number): number;
  describeReduction(elfCount: number): readonly JosephusReductionStep[];
}

/** Single playback frame in either step-by-step simulation or analytic reduction mode. */
export interface JosephusFrame {
  readonly mode: 'simulation' | 'analytic';
  readonly stepIndex: number;
  readonly elfCount: number;
  readonly remainingCount: number;
  readonly winner: number | null;
  readonly note: string;
  readonly presents: readonly number[] | null;
  readonly stealerElf: number | null;
  readonly victimElf: number | null;
  readonly activeRing: readonly number[] | null;
  readonly formula: string | null;
  readonly highlightElf: number | null;
  readonly eliminatedFraction: number;
}
