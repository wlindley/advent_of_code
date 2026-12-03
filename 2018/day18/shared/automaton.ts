import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import type { LumberPolicy } from './policy';
import {
  ACRE_LUMBER,
  ACRE_OPEN,
  ACRE_TREES,
  LumberArea,
  type AcreKind,
  type LumberCycleInfo,
  type LumberEvolutionResult,
  type LumberTraceFrame,
} from './types';

interface SimulationRun {
  readonly history: readonly LumberArea[];
  readonly finalArea: LumberArea;
  readonly cycle: LumberCycleInfo | null;
  readonly simulatedMinutes: number;
}

function nextAcreState(center: AcreKind, trees: number, lumber: number): AcreKind {
  if (center === ACRE_OPEN) return trees >= 3 ? ACRE_TREES : ACRE_OPEN;
  if (center === ACRE_TREES) return lumber >= 3 ? ACRE_LUMBER : ACRE_TREES;
  return lumber >= 1 && trees >= 1 ? ACRE_LUMBER : ACRE_OPEN;
}

function fillPaddedGrid(area: LumberArea, padded: Uint8Array): void {
  const stride = area.width + 2;
  const cells = area.extractCellsCopy();
  for (let y = 0; y < area.height; y += 1) {
    const srcOffset = y * area.width;
    const dstOffset = (y + 1) * stride + 1;
    padded.set(cells.subarray(srcOffset, srcOffset + area.width), dstOffset);
  }
}

function stepWithBuffer(area: LumberArea, padded: Uint8Array, nextCells: Uint8Array): LumberArea {
  fillPaddedGrid(area, padded);
  const stride = area.width + 2;
  const offsets = [-stride - 1, -stride, -stride + 1, -1, 1, stride - 1, stride, stride + 1];
  for (let y = 0; y < area.height; y += 1) {
    const padRow = (y + 1) * stride + 1;
    const outRow = y * area.width;
    for (let x = 0; x < area.width; x += 1) {
      const p = padRow + x;
      let trees = 0;
      let lumber = 0;
      for (let k = 0; k < 8; k += 1) {
        const neighbor = padded[p + offsets[k]!]!;
        if (neighbor === ACRE_TREES) trees += 1;
        else if (neighbor === ACRE_LUMBER) lumber += 1;
      }
      nextCells[outRow + x] = nextAcreState(padded[p] as AcreKind, trees, lumber);
    }
  }
  return new LumberArea(area.width, area.height, nextCells);
}

/** Advances the lumber collection area by one simultaneous 8-neighbor minute. */
export function stepLumberArea(area: LumberArea): LumberArea {
  const padded = new Uint8Array((area.width + 2) * (area.height + 2));
  const nextCells = new Uint8Array(area.width * area.height);
  return stepWithBuffer(area, padded, nextCells);
}

function validateHorizon(targetMinutes: number, maxSimulationSteps: number): void {
  if (!Number.isInteger(targetMinutes) || targetMinutes < 0) {
    throw new RangeError(`targetMinutes must be a non-negative integer, got ${targetMinutes}`);
  }
  if (!Number.isInteger(maxSimulationSteps) || maxSimulationSteps < 1) {
    throw new RangeError(`maxSimulationSteps must be a positive integer, got ${maxSimulationSteps}`);
  }
}

function runSimulation(initial: LumberArea, targetMinutes: number, maxSimulationSteps: number): SimulationRun {
  validateHorizon(targetMinutes, maxSimulationSteps);
  const padded = new Uint8Array((initial.width + 2) * (initial.height + 2));
  const scratch = new Uint8Array(initial.width * initial.height);
  const seen = new Map<string, number>([[initial.toKey(), 0]]);
  const history: LumberArea[] = [initial];
  let current = initial;
  for (let minute = 1; minute <= targetMinutes; minute += 1) {
    if (minute > maxSimulationSteps) {
      throw new RangeError(`Simulation exceeded maxSimulationSteps (${maxSimulationSteps}) before minute ${targetMinutes}`);
    }
    const next = stepWithBuffer(current, padded, scratch);
    const key = next.toKey();
    const prior = seen.get(key);
    if (prior !== undefined) {
      const period = minute - prior;
      const finalIndex = prior + ((targetMinutes - prior) % period);
      const cycle = Object.freeze({ startMinute: prior, detectedAtMinute: minute, period });
      history.push(next);
      return Object.freeze({ history, finalArea: history[finalIndex]!, cycle, simulatedMinutes: minute });
    }
    seen.set(key, minute);
    history.push(next);
    current = next;
  }
  return Object.freeze({ history, finalArea: current, cycle: null, simulatedMinutes: targetMinutes });
}

/** Evolves a lumber area to `targetMinutes` using cycle detection when a state repeats. */
export function evolveLumberArea(
  initial: LumberArea,
  targetMinutes: number,
  maxSimulationSteps: number,
): LumberEvolutionResult {
  const run = runSimulation(initial, targetMinutes, maxSimulationSteps);
  return Object.freeze({
    finalArea: run.finalArea,
    cycle: run.cycle,
    simulatedMinutes: run.simulatedMinutes,
  });
}

function buildTraceFrame(
  rawIndex: number,
  run: SimulationRun,
  resourceValues: readonly number[],
  targetMinutes: number,
): LumberTraceFrame {
  const isJumped = run.cycle !== null && rawIndex === run.history.length;
  if (isJumped) {
    const historySlice = Object.freeze([...resourceValues, run.finalArea.resourceValue]);
    return Object.freeze({
      minute: targetMinutes,
      area: run.finalArea,
      resourceHistory: historySlice,
      cycle: run.cycle,
      jumpedToTarget: true,
    });
  }
  const isCycleLockFrame = run.cycle !== null && rawIndex === run.history.length - 1;
  return Object.freeze({
    minute: rawIndex,
    area: run.history[rawIndex]!,
    resourceHistory: Object.freeze(resourceValues.slice(0, rawIndex + 1)),
    cycle: isCycleLockFrame ? run.cycle : null,
    jumpedToTarget: false,
  });
}

/** Captures up to `maxSteps` uniformly sampled trace frames including cycle-jump extrapolation. */
export function traceLumberArea(
  initial: LumberArea,
  policy: LumberPolicy,
  maxSteps: number,
): readonly LumberTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const run = runSimulation(initial, policy.targetMinutes, policy.maxSimulationSteps);
  const resourceValues = run.history.map((area) => area.resourceValue);
  const hasJumpFrame = run.cycle !== null && run.simulatedMinutes < policy.targetMinutes;
  const totalRawFrames = run.history.length + (hasJumpFrame ? 1 : 0);
  const indices = sampleTraceIndices(totalRawFrames, limit);
  return Object.freeze(indices.map((idx) => buildTraceFrame(idx, run, resourceValues, policy.targetMinutes)));
}
