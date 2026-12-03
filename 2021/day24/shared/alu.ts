export type Register = 'w' | 'x' | 'y' | 'z';

export const REGISTERS: readonly Register[] = Object.freeze(['w', 'x', 'y', 'z']);

export type BinaryOpcode = 'add' | 'mul' | 'div' | 'mod' | 'eql';

export type Operand =
  | { readonly kind: 'register'; readonly register: Register }
  | { readonly kind: 'literal'; readonly value: number };

export type AluInstruction =
  | { readonly opcode: 'inp'; readonly target: Register }
  | { readonly opcode: BinaryOpcode; readonly target: Register; readonly operand: Operand };

export interface AluSliceResult {
  readonly state: AluState;
  readonly inputsConsumed: number;
}

function normalizeSafeInt(value: number, label: string): number {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${label} must be a safe integer, got ${value}`);
  }
  return value + 0;
}

/** Immutable 4-register ALU state with -0 normalized to +0. */
export class AluState {
  readonly w: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;

  constructor(w: number, x: number, y: number, z: number) {
    this.w = normalizeSafeInt(w, 'register w');
    this.x = normalizeSafeInt(x, 'register x');
    this.y = normalizeSafeInt(y, 'register y');
    this.z = normalizeSafeInt(z, 'register z');
    Object.freeze(this);
  }

  read(reg: Register): number {
    return this[reg];
  }

  withRegister(reg: Register, value: number): AluState {
    const next = { w: this.w, x: this.x, y: this.y, z: this.z, [reg]: value + 0 };
    return new AluState(next.w, next.x, next.y, next.z);
  }
}

export const INITIAL_ALU_STATE = new AluState(0, 0, 0, 0);

function safeDiv(a: number, b: number): number {
  if (b === 0) throw new RangeError('ALU division by zero');
  return Math.trunc(a / b) + 0;
}

function safeMod(a: number, b: number): number {
  if (a < 0 || b <= 0) {
    throw new RangeError(`ALU modulo requires a >= 0 and b > 0, got ${a} % ${b}`);
  }
  return (a % b) + 0;
}

export const BINARY_OPS: Readonly<Record<BinaryOpcode, (a: number, b: number) => number>> =
  Object.freeze({
    add: (a, b) => a + b + 0,
    mul: (a, b) => a * b + 0,
    div: safeDiv,
    mod: safeMod,
    eql: (a, b) => (a === b ? 1 : 0),
  });

function resolveOperand(state: AluState, operand: Operand): number {
  return operand.kind === 'register' ? state[operand.register] : operand.value;
}

/** Executes a slice of ALU instructions starting from `initialState`. */
export function executeAluSlice(
  instructions: readonly AluInstruction[],
  inputs: readonly number[],
  initialState: AluState,
): AluSliceResult {
  let state = initialState;
  let inputIndex = 0;
  for (const inst of instructions) {
    if (inst.opcode === 'inp') {
      if (inputIndex >= inputs.length) {
        throw new RangeError('ALU input underflow');
      }
      const value = normalizeSafeInt(inputs[inputIndex]!, 'input');
      inputIndex += 1;
      state = state.withRegister(inst.target, value);
    } else {
      const lhs = state[inst.target];
      const rhs = resolveOperand(state, inst.operand);
      state = state.withRegister(inst.target, BINARY_OPS[inst.opcode](lhs, rhs));
    }
  }
  return Object.freeze({ state, inputsConsumed: inputIndex });
}

/** Executes a full ALU program from zeroed registers, asserting all inputs are consumed. */
export function runAluProgram(
  instructions: readonly AluInstruction[],
  inputs: readonly number[],
): AluState {
  const result = executeAluSlice(instructions, inputs, INITIAL_ALU_STATE);
  if (result.inputsConsumed !== inputs.length) {
    throw new RangeError(
      `Expected ${result.inputsConsumed} inputs, received ${inputs.length}`,
    );
  }
  return result.state;
}

/** Decodes non-negative `z` as a base-26 stack ordered bottom-to-top. */
export function decodeBase26Stack(z: number): readonly number[] {
  let rem = normalizeSafeInt(z, 'z');
  if (rem < 0) {
    throw new RangeError(`z must be non-negative to decode base-26 stack, got ${rem}`);
  }
  const digits: number[] = [];
  while (rem > 0) {
    digits.push(rem % 26);
    rem = Math.trunc(rem / 26);
  }
  digits.reverse();
  return Object.freeze(digits);
}
