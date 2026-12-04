import type { BinaryGateKind, CircuitGate, SignalAtom } from './types';

export const UINT16_MASK = 0xffff;

const BINARY_OPS: Readonly<Record<BinaryGateKind, (a: number, b: number) => number>> = {
  AND: (a, b) => (a & b) & UINT16_MASK,
  OR: (a, b) => (a | b) & UINT16_MASK,
  LSHIFT: (a, b) => (b >= 16 ? 0 : (a << b) & UINT16_MASK),
  RSHIFT: (a, b) => (b >= 16 ? 0 : (a >>> b) & UINT16_MASK),
};

/** Validates that a numeric value is an unsigned 16-bit integer in `0..65535`. */
export function validateUint16(value: number, label: string): number {
  if (!Number.isInteger(value) || value < 0 || value > UINT16_MASK) {
    throw new RangeError(`${label} must be a uint16 integer (0..65535), got ${value}`);
  }
  return value;
}

/** Formats a signal atom (literal or wire identifier) for gate expressions. */
export function formatAtom(atom: SignalAtom): string {
  return atom.kind === 'literal' ? String(atom.value) : atom.name;
}

/** Resolves a signal atom against evaluated wire signals, throwing if a wire is absent. */
export function resolveAtom(atom: SignalAtom, signals: ReadonlyMap<string, number>): number {
  if (atom.kind === 'literal') return atom.value;
  const value = signals.get(atom.name);
  if (value === undefined) {
    throw new Error(`Missing signal for wire: ${atom.name}`);
  }
  return value;
}

function uniqueWireDeps(atoms: readonly SignalAtom[]): readonly string[] {
  const deps = new Set<string>();
  for (const atom of atoms) {
    if (atom.kind === 'wire') deps.add(atom.name);
  }
  return Object.freeze([...deps]);
}

/** Direct wire or literal assignment gate (`x -> a`). */
export class AssignGate implements CircuitGate {
  readonly kind = 'ASSIGN' as const;
  readonly dependencies: readonly string[];
  readonly expression: string;

  constructor(
    readonly input: SignalAtom,
    readonly output: string,
  ) {
    this.dependencies = uniqueWireDeps([input]);
    this.expression = `${formatAtom(input)} -> ${output}`;
    Object.freeze(this);
  }

  evaluate(signals: ReadonlyMap<string, number>): number {
    return resolveAtom(this.input, signals);
  }
}

/** Bitwise 16-bit complement gate (`NOT x -> h`). */
export class NotGate implements CircuitGate {
  readonly kind = 'NOT' as const;
  readonly dependencies: readonly string[];
  readonly expression: string;

  constructor(
    readonly input: SignalAtom,
    readonly output: string,
  ) {
    this.dependencies = uniqueWireDeps([input]);
    this.expression = `NOT ${formatAtom(input)} -> ${output}`;
    Object.freeze(this);
  }

  evaluate(signals: ReadonlyMap<string, number>): number {
    return (~resolveAtom(this.input, signals)) & UINT16_MASK;
  }
}

/** Binary 16-bit bitwise or shift gate (`x AND y -> d`, `x LSHIFT 2 -> f`, etc.). */
export class BinaryGate implements CircuitGate {
  readonly dependencies: readonly string[];
  readonly expression: string;

  constructor(
    readonly kind: BinaryGateKind,
    readonly left: SignalAtom,
    readonly right: SignalAtom,
    readonly output: string,
  ) {
    this.dependencies = uniqueWireDeps([left, right]);
    this.expression = `${formatAtom(left)} ${kind} ${formatAtom(right)} -> ${output}`;
    Object.freeze(this);
  }

  evaluate(signals: ReadonlyMap<string, number>): number {
    const a = resolveAtom(this.left, signals);
    const b = resolveAtom(this.right, signals);
    return BINARY_OPS[this.kind](a, b);
  }
}
