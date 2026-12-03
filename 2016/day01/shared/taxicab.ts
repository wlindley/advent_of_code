import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseTaxicabInstructions } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type GridPoint,
  type TaxicabInstruction,
  type TaxicabMode,
  type TaxicabTraceFrame,
  type Turn,
} from './types';

const DX = [0, 1, 0, -1] as const;
const DY = [1, 0, -1, 0] as const;
const HEADING_NAMES = ['N', 'E', 'S', 'W'] as const;
const ORIGIN: GridPoint = Object.freeze({ x: 0, y: 0 });

interface StepSnapshot {
  readonly instructionIndex: number;
  readonly instructionLabel: string;
  readonly heading: number;
  readonly position: GridPoint;
  readonly revisitPoint: GridPoint | null;
}

export interface TaxicabPolicy {
  readonly mode: TaxicabMode;
  readonly label: string;
  solve(instructions: readonly TaxicabInstruction[]): number;
  trace(instructions: readonly TaxicabInstruction[], maxSteps: number): readonly TaxicabTraceFrame[];
}

/** Computes Manhattan distance |x| + |y| from the origin. */
export function manhattanDistance(p: GridPoint): number {
  return Math.abs(p.x) + Math.abs(p.y);
}

function nextHeading(heading: number, turn: Turn): number {
  return (heading + (turn === 'R' ? 1 : 3)) & 3;
}

function createStartSnapshot(): StepSnapshot {
  return Object.freeze({
    instructionIndex: -1,
    instructionLabel: 'Start',
    heading: 0,
    position: ORIGIN,
    revisitPoint: null,
  });
}

function collectFinalSteps(instructions: readonly TaxicabInstruction[]): readonly StepSnapshot[] {
  const steps: StepSnapshot[] = [createStartSnapshot()];
  let x = 0;
  let y = 0;
  let heading = 0;
  for (let i = 0; i < instructions.length; i += 1) {
    const instr = instructions[i]!;
    heading = nextHeading(heading, instr.turn);
    x += DX[heading]! * instr.blocks;
    y += DY[heading]! * instr.blocks;
    steps.push(Object.freeze({
      instructionIndex: i,
      instructionLabel: `${instr.turn}${instr.blocks}`,
      heading,
      position: Object.freeze({ x, y }),
      revisitPoint: null,
    }));
  }
  return steps;
}

function collectRevisitSteps(instructions: readonly TaxicabInstruction[]): readonly StepSnapshot[] {
  const steps: StepSnapshot[] = [createStartSnapshot()];
  const visited = new Set<string>(['0,0']);
  let x = 0;
  let y = 0;
  let heading = 0;
  for (let i = 0; i < instructions.length; i += 1) {
    const instr = instructions[i]!;
    heading = nextHeading(heading, instr.turn);
    const label = `${instr.turn}${instr.blocks}`;
    for (let b = 0; b < instr.blocks; b += 1) {
      x += DX[heading]!;
      y += DY[heading]!;
      const key = `${x},${y}`;
      if (visited.has(key)) {
        const pos = Object.freeze({ x, y });
        steps.push(Object.freeze({ instructionIndex: i, instructionLabel: label, heading, position: pos, revisitPoint: pos }));
        return steps;
      }
      visited.add(key);
    }
    steps.push(Object.freeze({ instructionIndex: i, instructionLabel: label, heading, position: Object.freeze({ x, y }), revisitPoint: null }));
  }
  throw new Error('No intersection was revisited along the route');
}

function formatStepSummary(step: number, totalSteps: number, snap: StepSnapshot, distance: number): string {
  const p = snap.position;
  if (snap.instructionIndex < 0) return 'Start at (0, 0) facing N';
  if (snap.revisitPoint !== null) {
    return `[${step}/${totalSteps}] ${snap.instructionLabel}: revisit at (${p.x}, ${p.y}), dist ${distance}`;
  }
  return `[${step}/${totalSteps}] ${snap.instructionLabel} -> (${p.x}, ${p.y}) facing ${HEADING_NAMES[snap.heading]!}, dist ${distance}`;
}

function buildTraceFrames(
  steps: readonly StepSnapshot[],
  mode: TaxicabMode,
  maxSteps: number,
): readonly TaxicabTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const totalSteps = steps.length - 1;
  const sampled = sampleTraceIndices(steps.length, limit);
  const allPositions: GridPoint[] = [];
  for (let i = 0; i < steps.length; i += 1) {
    allPositions.push(steps[i]!.position);
  }
  const frames: TaxicabTraceFrame[] = [];
  for (const idx of sampled) {
    const snap = steps[idx]!;
    const distance = manhattanDistance(snap.position);
    frames.push(Object.freeze({
      step: idx,
      totalSteps,
      mode,
      instructionIndex: snap.instructionIndex,
      instructionLabel: snap.instructionLabel,
      heading: snap.heading,
      position: snap.position,
      distance,
      pathPoints: Object.freeze(allPositions.slice(0, idx + 1)),
      revisitPoint: snap.revisitPoint,
      summary: formatStepSummary(idx, totalSteps, snap, distance),
    }));
  }
  return Object.freeze(frames);
}

export const FINAL_DESTINATION_POLICY: TaxicabPolicy = Object.freeze({
  mode: 'final-destination',
  label: 'Final Destination',
  solve(instructions: readonly TaxicabInstruction[]): number {
    const steps = collectFinalSteps(instructions);
    return manhattanDistance(steps[steps.length - 1]!.position);
  },
  trace(instructions: readonly TaxicabInstruction[], maxSteps: number): readonly TaxicabTraceFrame[] {
    return buildTraceFrames(collectFinalSteps(instructions), 'final-destination', maxSteps);
  },
});

export const FIRST_REVISIT_POLICY: TaxicabPolicy = Object.freeze({
  mode: 'first-revisit',
  label: 'First Revisit',
  solve(instructions: readonly TaxicabInstruction[]): number {
    const steps = collectRevisitSteps(instructions);
    return manhattanDistance(steps[steps.length - 1]!.position);
  },
  trace(instructions: readonly TaxicabInstruction[], maxSteps: number): readonly TaxicabTraceFrame[] {
    return buildTraceFrames(collectRevisitSteps(instructions), 'first-revisit', maxSteps);
  },
});

/** Reusable Advent of Code 2016 Day 1 solver parameterized by destination policy. */
export class TaxicabSolver implements Required<PuzzleSolver<readonly TaxicabInstruction[], number, TaxicabTraceFrame>> {
  private readonly policy: TaxicabPolicy;

  constructor(policy: TaxicabPolicy) {
    this.policy = policy;
  }

  get mode(): TaxicabMode { return this.policy.mode; }
  get policyLabel(): string { return this.policy.label; }
  parse(raw: string): readonly TaxicabInstruction[] { return parseTaxicabInstructions(raw); }
  solve(instructions: readonly TaxicabInstruction[]): number { return this.policy.solve(instructions); }

  trace(instructions: readonly TaxicabInstruction[], options?: TraceOptions): readonly TaxicabTraceFrame[] {
    const maxSteps = options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps;
    return this.policy.trace(instructions, maxSteps);
  }
}
