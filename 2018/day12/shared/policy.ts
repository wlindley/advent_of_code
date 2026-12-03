import type { SustainabilityMode } from './types';

export interface SustainabilityPolicy {
  readonly mode: SustainabilityMode;
  readonly targetGenerations: bigint;
  readonly maxSimulationSteps: number;
  readonly label: string;
}

export const TWENTY_GENERATIONS_POLICY: SustainabilityPolicy = Object.freeze({
  mode: 'short-20',
  targetGenerations: 20n,
  maxSimulationSteps: 1000,
  label: '20 Generations (Part 1)',
});

export const FIFTY_BILLION_GENERATIONS_POLICY: SustainabilityPolicy = Object.freeze({
  mode: 'long-50b',
  targetGenerations: 50_000_000_000n,
  maxSimulationSteps: 50_000,
  label: '50B Generations (Part 2)',
});
