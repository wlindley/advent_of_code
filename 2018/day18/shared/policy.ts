import type { LumberMode } from './types';

/** Polymorphic simulation-horizon policy shared across Part 1 and Part 2. */
export interface LumberPolicy {
  readonly mode: LumberMode;
  readonly targetMinutes: number;
  readonly maxSimulationSteps: number;
  readonly label: string;
}

/** Part 1 policy: simulate 10 minutes directly. */
export const TEN_MINUTES_POLICY: LumberPolicy = Object.freeze({
  mode: 'ten-minutes',
  targetMinutes: 10,
  maxSimulationSteps: 100,
  label: '10 Minutes',
});

/** Part 2 policy: extrapolate to 1,000,000,000 minutes via cycle detection. */
export const ONE_BILLION_MINUTES_POLICY: LumberPolicy = Object.freeze({
  mode: 'one-billion',
  targetMinutes: 1_000_000_000,
  maxSimulationSteps: 5_000,
  label: '1,000,000,000 Minutes (Cycle Lock)',
});
