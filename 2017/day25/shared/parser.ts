import type { StateBranch, StateRule, TapeDirection, TuringBlueprint } from './types';

interface ParsedBranch {
  readonly bit: 0 | 1;
  readonly branch: StateBranch;
}

function parseHeader(lines: readonly string[]): { readonly startState: string; readonly checksumSteps: number } {
  const startMatch = /^Begin in state ([A-Z]+)\.$/.exec(lines[0]!);
  if (startMatch === null) {
    throw new Error(`Invalid Begin in state line: ${lines[0]}`);
  }
  if (lines.length < 2) {
    throw new Error('Missing diagnostic checksum header line');
  }
  const checksumMatch = /^Perform a diagnostic checksum after (\d+) steps?\.$/.exec(lines[1]!);
  if (checksumMatch === null) {
    throw new Error(`Invalid diagnostic checksum line: ${lines[1]}`);
  }
  const checksumSteps = Number(checksumMatch[1]);
  if (!Number.isSafeInteger(checksumSteps) || checksumSteps <= 0) {
    throw new Error(`Checksum steps must be a positive integer, got ${checksumMatch[1]}`);
  }
  return { startState: startMatch[1]!, checksumSteps };
}

function parseBranch(lines: readonly string[], offset: number): ParsedBranch {
  if (offset + 3 >= lines.length) {
    throw new Error(`Incomplete state branch block at line index ${offset}`);
  }
  const valueMatch = /^If the current value is ([01]):$/.exec(lines[offset]!);
  if (valueMatch === null) {
    throw new Error(`Invalid current value line: ${lines[offset]}`);
  }
  const writeMatch = /^- Write the value ([01])\.$/.exec(lines[offset + 1]!);
  if (writeMatch === null) {
    throw new Error(`Invalid write value line: ${lines[offset + 1]}`);
  }
  const moveMatch = /^- Move one slot to the (left|right)\.$/.exec(lines[offset + 2]!);
  if (moveMatch === null) {
    throw new Error(`Invalid move direction line: ${lines[offset + 2]}`);
  }
  const nextMatch = /^- Continue with state ([A-Z]+)\.$/.exec(lines[offset + 3]!);
  if (nextMatch === null) {
    throw new Error(`Invalid continue state line: ${lines[offset + 3]}`);
  }
  const bit: 0 | 1 = valueMatch[1] === '1' ? 1 : 0;
  const writeValue: 0 | 1 = writeMatch[1] === '1' ? 1 : 0;
  const move: TapeDirection = moveMatch[1] === 'left' ? -1 : 1;
  return {
    bit,
    branch: Object.freeze({ writeValue, move, nextState: nextMatch[1]! }),
  };
}

function parseStateBlock(lines: readonly string[], offset: number): StateRule {
  const stateMatch = /^In state ([A-Z]+):$/.exec(lines[offset]!);
  if (stateMatch === null) {
    throw new Error(`Invalid state header line: ${lines[offset]}`);
  }
  const name = stateMatch[1]!;
  const first = parseBranch(lines, offset + 1);
  const second = parseBranch(lines, offset + 5);
  if (first.bit === second.bit) {
    throw new Error(`Duplicate branch for value ${first.bit} in state ${name}`);
  }
  const onZero = first.bit === 0 ? first.branch : second.branch;
  const onOne = first.bit === 1 ? first.branch : second.branch;
  return Object.freeze({ name, onZero, onOne });
}

function validateBlueprint(startState: string, states: readonly StateRule[]): void {
  if (states.length === 0) {
    throw new Error('Blueprint defines no states');
  }
  const names = new Set<string>();
  for (const state of states) {
    if (names.has(state.name)) {
      throw new Error(`Duplicate state definition: ${state.name}`);
    }
    names.add(state.name);
  }
  if (!names.has(startState)) {
    throw new Error(`Unknown start state: ${startState}`);
  }
  for (const state of states) {
    if (!names.has(state.onZero.nextState)) {
      throw new Error(`Unknown next state ${state.onZero.nextState} in state ${state.name}`);
    }
    if (!names.has(state.onOne.nextState)) {
      throw new Error(`Unknown next state ${state.onOne.nextState} in state ${state.name}`);
    }
  }
}

/** Parses an AoC 2017 Day 25 Turing machine blueprint into a frozen domain model. */
export function parseTuringBlueprint(raw: string): TuringBlueprint {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new Error('Blueprint input cannot be empty');
  }
  const { startState, checksumSteps } = parseHeader(lines);
  const states: StateRule[] = [];
  for (let offset = 2; offset < lines.length; offset += 9) {
    states.push(parseStateBlock(lines, offset));
  }
  validateBlueprint(startState, states);
  return Object.freeze({
    startState,
    checksumSteps,
    states: Object.freeze(states),
  });
}
