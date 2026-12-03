import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import { HexFloorAutomaton } from './automaton';
import type { HexCoord, LobbyPlan } from './hex';
import { DEFAULT_MAX_TRACE_STEPS, LobbyTraceFrame } from './trace';

function seedInitialTiles(automaton: HexFloorAutomaton, plan: LobbyPlan): void {
  for (const path of plan.paths) {
    automaton.flipTile(path.target);
  }
}

/** Simulates initial flips followed by `days` living-exhibit steps and returns black tile count. */
export function simulateLobbyFloor(plan: LobbyPlan, days: number): number {
  const automaton = new HexFloorAutomaton(plan.initialBounds, days);
  seedInitialTiles(automaton, plan);
  for (let d = 0; d < days; d += 1) {
    automaton.stepDay();
  }
  return automaton.blackCount;
}

/** Captures uniformly sampled frames across the initial tile-flipping sequence. */
export function traceInitialFlips(plan: LobbyPlan, maxSteps: number): readonly LobbyTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const total = plan.instructionCount;
  const targets = sampleTraceIndices(total + 1, limit);
  const automaton = new HexFloorAutomaton(plan.initialBounds, 0);
  const frames: LobbyTraceFrame[] = [];
  let applied = 0;
  let focusTile: HexCoord | null = null;

  for (const target of targets) {
    while (applied < target) {
      focusTile = plan.paths[applied]!.target;
      automaton.flipTile(focusTile);
      applied += 1;
    }
    frames.push(
      new LobbyTraceFrame({
        phase: 'flip',
        step: applied,
        totalSteps: total,
        focusTile,
        snapshot: automaton.snapshotFlip(focusTile),
      }),
    );
  }
  return Object.freeze(frames);
}

/** Captures uniformly sampled frames across days `0..days` of the living-art exhibit. */
export function traceLivingExhibit(plan: LobbyPlan, days: number, maxSteps: number): readonly LobbyTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const automaton = new HexFloorAutomaton(plan.initialBounds, days);
  seedInitialTiles(automaton, plan);
  const targets = sampleTraceIndices(days + 1, limit);
  const frames: LobbyTraceFrame[] = [];

  for (const target of targets) {
    while (automaton.day < target) {
      automaton.stepDay();
    }
    frames.push(
      new LobbyTraceFrame({
        phase: 'exhibit',
        step: automaton.day,
        totalSteps: days,
        focusTile: null,
        snapshot: automaton.snapshotDay(),
      }),
    );
  }
  return Object.freeze(frames);
}
