import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  HISTORY_WINDOW_ROWS,
  PotGeneration,
  type CycleDetection,
  type EvolutionResult,
  type GardenTraceFrame,
  type SustainabilityMode,
  type TunnelConfig,
} from './types';

const PLANT_CHAR_CODE = 35;
const MAX_TRACE_SIMULATION_STEPS = 50_000;

interface RecordedState {
  readonly state: PotGeneration;
  readonly cycle: CycleDetection | null;
  readonly jumpedToTarget: boolean;
}

interface SeenRecord {
  readonly generation: bigint;
  readonly origin: bigint;
}

interface SimulationOutput {
  readonly result: EvolutionResult;
  readonly entries: readonly RecordedState[];
}

function assertEvolutionArgs(targetGenerations: bigint, maxSimulationSteps: number): void {
  if (targetGenerations < 0n) {
    throw new RangeError(`targetGenerations must be non-negative, got ${targetGenerations}`);
  }
  if (!Number.isInteger(maxSimulationSteps) || maxSimulationSteps < 1) {
    throw new RangeError(
      `maxSimulationSteps must be a positive integer, got ${maxSimulationSteps}`,
    );
  }
}

/** Advances a canonical PotGeneration by exactly one generation under a 32-bit rule mask. */
export function stepGeneration(state: PotGeneration, ruleMask: number): PotGeneration {
  if (state.isEmpty) {
    return new PotGeneration(state.generation + 1n, 0n, '');
  }
  const pattern = state.pattern;
  const len = pattern.length;
  let window = 0;
  let nextRaw = '';
  for (let offset = 0; offset < len + 4; offset += 1) {
    const bit = offset < len && pattern.charCodeAt(offset) === PLANT_CHAR_CODE ? 1 : 0;
    window = ((window << 1) | bit) & 0x1f;
    nextRaw += ((ruleMask >>> window) & 1) !== 0 ? '#' : '.';
  }
  return PotGeneration.fromRaw(state.generation + 1n, state.origin - 2n, nextRaw);
}

function extrapolateCycle(
  state: PotGeneration,
  prev: SeenRecord,
  targetGenerations: bigint,
  ruleMask: number,
): { readonly finalState: PotGeneration; readonly cycle: CycleDetection } {
  const period = state.generation - prev.generation;
  const shiftPerCycle = state.origin - prev.origin;
  const cycle: CycleDetection = Object.freeze({
    startGeneration: prev.generation,
    detectedAtGeneration: state.generation,
    period,
    shiftPerCycle,
  });
  const remaining = targetGenerations - state.generation;
  const fullCycles = remaining / period;
  const remainder = remaining % period;
  let cursor = state;
  for (let r = 0n; r < remainder; r += 1n) {
    cursor = stepGeneration(cursor, ruleMask);
  }
  const finalOrigin = cursor.origin + fullCycles * shiftPerCycle;
  const finalState = new PotGeneration(targetGenerations, finalOrigin, cursor.pattern);
  return { finalState, cycle };
}

function buildCycleOutput(
  state: PotGeneration,
  prev: SeenRecord,
  targetGenerations: bigint,
  ruleMask: number,
  entries: RecordedState[] | null,
): SimulationOutput {
  const { finalState, cycle } = extrapolateCycle(state, prev, targetGenerations, ruleMask);
  if (entries !== null) {
    entries.push({ state, cycle, jumpedToTarget: false });
    if (state.generation < targetGenerations) {
      entries.push({ state: finalState, cycle, jumpedToTarget: true });
    }
  }
  return { result: Object.freeze({ finalState, cycle }), entries: entries ?? [] };
}

function simulateEvolution(
  config: TunnelConfig,
  targetGenerations: bigint,
  maxSimulationSteps: number,
  recordHistory: boolean,
): SimulationOutput {
  assertEvolutionArgs(targetGenerations, maxSimulationSteps);
  let state = config.initial;
  const entries: RecordedState[] | null = recordHistory
    ? [{ state, cycle: null, jumpedToTarget: false }]
    : null;
  const seen = new Map<string, SeenRecord>([
    [state.pattern, { generation: state.generation, origin: state.origin }],
  ]);
  for (let steps = 0; state.generation < targetGenerations; steps += 1) {
    if (steps >= maxSimulationSteps) {
      throw new RangeError(`Exceeded maxSimulationSteps (${maxSimulationSteps}) without cycle`);
    }
    state = stepGeneration(state, config.ruleMask);
    const prev = seen.get(state.pattern);
    if (prev !== undefined) {
      return buildCycleOutput(state, prev, targetGenerations, config.ruleMask, entries);
    }
    seen.set(state.pattern, { generation: state.generation, origin: state.origin });
    if (entries !== null) entries.push({ state, cycle: null, jumpedToTarget: false });
  }
  return { result: Object.freeze({ finalState: state, cycle: null }), entries: entries ?? [] };
}

/** Evolves plants for targetGenerations using canonical-pattern cycle detection for large targets. */
export function evolveGenerations(
  config: TunnelConfig,
  targetGenerations: bigint,
  maxSimulationSteps: number,
): EvolutionResult {
  return simulateEvolution(config, targetGenerations, maxSimulationSteps, false).result;
}

/** Builds a bounded sequence of space-time visualization frames up to maxSteps. */
export function traceEvolution(
  config: TunnelConfig,
  targetGenerations: bigint,
  mode: SustainabilityMode,
  maxSteps: number,
): readonly GardenTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const { entries } = simulateEvolution(
    config,
    targetGenerations,
    MAX_TRACE_SIMULATION_STEPS,
    true,
  );
  const indices = sampleTraceIndices(entries.length, limit);
  const totalSteps = indices.length;
  return Object.freeze(
    indices.map((entryIndex, stepIndex) => {
      const entry = entries[entryIndex]!;
      const windowStart = Math.max(0, entryIndex - HISTORY_WINDOW_ROWS + 1);
      const history = Object.freeze(
        entries.slice(windowStart, entryIndex + 1).map((row) => row.state),
      );
      return Object.freeze({
        stepIndex,
        totalSteps,
        mode,
        state: entry.state,
        history,
        cycle: entry.cycle,
        jumpedToTarget: entry.jumpedToTarget,
      });
    }),
  );
}
