import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseTuringBlueprint } from './parser';
import {
  DEFAULT_INITIAL_TAPE_SIZE,
  DEFAULT_MAX_TRACE_STEPS,
  TAPE_WINDOW_RADIUS,
  type StateBranch,
  type TuringBlueprint,
  type TuringTraceFrame,
} from './types';

interface CompiledMachine {
  readonly stateNames: readonly string[];
  readonly startIndex: number;
  readonly writeTable: Uint8Array;
  readonly moveTable: Int8Array;
  readonly nextStateTable: Uint16Array;
}

interface TraceRunner {
  tape: Uint8Array;
  zeroIndex: number;
  cursor: number;
  state: number;
  onesCount: number;
}

function writeBranch(m: CompiledMachine, ids: ReadonlyMap<string, number>, slot: number, b: StateBranch): void {
  m.writeTable[slot] = b.writeValue;
  m.moveTable[slot] = b.move;
  m.nextStateTable[slot] = ids.get(b.nextState)!;
}

function compileMachine(blueprint: TuringBlueprint): CompiledMachine {
  const count = blueprint.states.length;
  const stateNames = blueprint.states.map((s) => s.name);
  const ids = new Map<string, number>(stateNames.map((name, idx) => [name, idx]));
  const machine: CompiledMachine = {
    stateNames,
    startIndex: ids.get(blueprint.startState)!,
    writeTable: new Uint8Array(count * 2),
    moveTable: new Int8Array(count * 2),
    nextStateTable: new Uint16Array(count * 2),
  };
  for (let i = 0; i < count; i += 1) {
    const rule = blueprint.states[i]!;
    writeBranch(machine, ids, i * 2, rule.onZero);
    writeBranch(machine, ids, i * 2 + 1, rule.onOne);
  }
  return machine;
}

function validateInitialTapeSize(initialTapeSize: number): void {
  if (!Number.isInteger(initialTapeSize) || initialTapeSize < 4 || initialTapeSize % 2 !== 0) {
    throw new RangeError(`initialTapeSize must be an even integer >= 4, got ${initialTapeSize}`);
  }
}

function growTape(tape: Uint8Array, cursor: number): { readonly nextTape: Uint8Array; readonly nextCursor: number; readonly shift: number } {
  const shift = tape.length >> 1;
  const nextTape = new Uint8Array(tape.length << 1);
  nextTape.set(tape, shift);
  return { nextTape, nextCursor: cursor + shift, shift };
}

/** Executes a parsed Turing blueprint using a flat recentering binary tape and returns the 1s checksum. */
export function runTuringMachine(blueprint: TuringBlueprint, initialTapeSize: number): number {
  validateInitialTapeSize(initialTapeSize);
  const { startIndex, writeTable, moveTable, nextStateTable } = compileMachine(blueprint);
  let tape: Uint8Array = new Uint8Array(initialTapeSize);
  let cursor = initialTapeSize >> 1;
  let state = startIndex;
  let onesCount = 0;

  for (let step = 0; step < blueprint.checksumSteps; step += 1) {
    const curBit = tape[cursor]!;
    const key = (state << 1) | curBit;
    const writeBit = writeTable[key]!;
    tape[cursor] = writeBit;
    onesCount += writeBit - curBit;
    cursor += moveTable[key]!;
    state = nextStateTable[key]!;
    if (cursor < 0 || cursor >= tape.length) {
      const grown = growTape(tape, cursor);
      tape = grown.nextTape;
      cursor = grown.nextCursor;
    }
  }
  return onesCount;
}

function buildTargetSteps(checksumSteps: number, maxSteps: number): readonly number[] {
  if (maxSteps === 1) return Object.freeze([checksumSteps]);
  if (checksumSteps + 1 <= maxSteps) return Object.freeze(Array.from({ length: checksumSteps + 1 }, (_, i) => i));
  const targets: number[] = [];
  for (let k = 0; k < maxSteps; k += 1) {
    targets.push(Math.round((k * checksumSteps) / (maxSteps - 1)));
  }
  return Object.freeze(targets);
}

function snapshotWindow(tape: Uint8Array, cursor: number): readonly (0 | 1)[] {
  const bits: (0 | 1)[] = [];
  for (let offset = -TAPE_WINDOW_RADIUS; offset <= TAPE_WINDOW_RADIUS; offset += 1) {
    const idx = cursor + offset;
    bits.push(idx >= 0 && idx < tape.length ? (tape[idx]! as 0 | 1) : 0);
  }
  return Object.freeze(bits);
}

function advanceTraceRunner(runner: TraceRunner, machine: CompiledMachine): void {
  const curBit = runner.tape[runner.cursor]!;
  const key = (runner.state << 1) | curBit;
  const writeBit = machine.writeTable[key]!;
  runner.tape[runner.cursor] = writeBit;
  runner.onesCount += writeBit - curBit;
  runner.cursor += machine.moveTable[key]!;
  runner.state = machine.nextStateTable[key]!;
  if (runner.cursor < 0 || runner.cursor >= runner.tape.length) {
    const grown = growTape(runner.tape, runner.cursor);
    runner.tape = grown.nextTape;
    runner.cursor = grown.nextCursor;
    runner.zeroIndex += grown.shift;
  }
}

function buildFrame(step: number, totalSteps: number, executedSteps: number, checksumSteps: number, machine: CompiledMachine, runner: TraceRunner): TuringTraceFrame {
  const currentState = machine.stateNames[runner.state]!;
  const cursorPos = runner.cursor - runner.zeroIndex;
  return Object.freeze({
    step,
    totalSteps,
    executedSteps,
    checksumSteps,
    currentState,
    cursorPos,
    onesCount: runner.onesCount,
    windowStartPos: cursorPos - TAPE_WINDOW_RADIUS,
    windowBits: snapshotWindow(runner.tape, runner.cursor),
    summary: `Step ${executedSteps.toLocaleString('en-US')}/${checksumSteps.toLocaleString('en-US')}: state ${currentState}, cursor ${cursorPos}, checksum ${runner.onesCount.toLocaleString('en-US')}`,
  });
}

/** Traces uniformly sampled execution snapshots of a Turing blueprint without allocating a full step log. */
export function traceTuringMachine(blueprint: TuringBlueprint, maxSteps: number, initialTapeSize: number): readonly TuringTraceFrame[] {
  validateInitialTapeSize(initialTapeSize);
  const targets = buildTargetSteps(blueprint.checksumSteps, maxSteps);
  const machine = compileMachine(blueprint);
  const zeroIndex = initialTapeSize >> 1;
  const runner: TraceRunner = { tape: new Uint8Array(initialTapeSize), zeroIndex, cursor: zeroIndex, state: machine.startIndex, onesCount: 0 };
  let targetIdx = 0;
  const totalSteps = targets.length - 1;
  const frames: TuringTraceFrame[] = [];
  if (targets[0] === 0) {
    frames.push(buildFrame(0, totalSteps, 0, blueprint.checksumSteps, machine, runner));
    targetIdx += 1;
  }
  for (let executed = 1; executed <= blueprint.checksumSteps; executed += 1) {
    advanceTraceRunner(runner, machine);
    if (executed === targets[targetIdx]) {
      frames.push(buildFrame(frames.length, totalSteps, executed, blueprint.checksumSteps, machine, runner));
      targetIdx += 1;
    }
  }
  return Object.freeze(frames);
}

/** PuzzleSolver implementation for AoC 2017 Day 25 ("The Halting Problem"). */
export class TuringMachineSolver implements PuzzleSolver<TuringBlueprint, number, TuringTraceFrame> {
  parse(raw: string): TuringBlueprint { return parseTuringBlueprint(raw); }
  solve(input: TuringBlueprint): number { return runTuringMachine(input, DEFAULT_INITIAL_TAPE_SIZE); }
  trace(input: TuringBlueprint, options?: TraceOptions): readonly TuringTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return traceTuringMachine(input, limit, DEFAULT_INITIAL_TAPE_SIZE);
  }
}
