import { DEFAULT_MAX_TICKS, type CartSimulationMode } from './types';

export interface CartPolicy {
  readonly mode: CartSimulationMode;
  readonly maxTicks: number;
  readonly label: string;
}

export const FIRST_CRASH_POLICY: CartPolicy = Object.freeze({
  mode: 'first-crash',
  maxTicks: DEFAULT_MAX_TICKS,
  label: 'First Crash (Part 1)',
});

export const LAST_SURVIVOR_POLICY: CartPolicy = Object.freeze({
  mode: 'last-survivor',
  maxTicks: DEFAULT_MAX_TICKS,
  label: 'Last Survivor (Part 2)',
});
