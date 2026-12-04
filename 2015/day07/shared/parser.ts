import { AssignGate, BinaryGate, NotGate, validateUint16 } from './gates';
import type { BinaryGateKind, CircuitGate, SignalAtom } from './types';

const WIRE_PATTERN = /^[a-z]+$/;
const LITERAL_PATTERN = /^\d+$/;

const BINARY_KINDS: ReadonlySet<string> = new Set<BinaryGateKind>([
  'AND',
  'OR',
  'LSHIFT',
  'RSHIFT',
]);

function parseAtom(token: string): SignalAtom {
  if (LITERAL_PATTERN.test(token)) {
    return { kind: 'literal', value: validateUint16(Number(token), 'signal literal') };
  }
  if (WIRE_PATTERN.test(token)) {
    return { kind: 'wire', name: token };
  }
  throw new Error(`Invalid signal atom: ${token}`);
}

function parseGateLhs(lhs: string, output: string): CircuitGate {
  const tokens = lhs.trim().split(/\s+/);
  if (tokens.length === 1) {
    return new AssignGate(parseAtom(tokens[0]!), output);
  }
  if (tokens.length === 2 && tokens[0] === 'NOT') {
    return new NotGate(parseAtom(tokens[1]!), output);
  }
  if (tokens.length === 3 && BINARY_KINDS.has(tokens[1]!)) {
    return new BinaryGate(
      tokens[1] as BinaryGateKind,
      parseAtom(tokens[0]!),
      parseAtom(tokens[2]!),
      output,
    );
  }
  throw new Error(`Invalid gate expression: ${lhs}`);
}

function parseGateLine(line: string, seenOutputs: Set<string>): CircuitGate {
  const parts = line.split(' -> ');
  if (parts.length !== 2) {
    throw new Error(`Invalid gate line (expected "lhs -> wire"): ${line}`);
  }
  const lhs = parts[0]!;
  const output = parts[1]!.trim();
  if (!WIRE_PATTERN.test(output)) {
    throw new Error(`Invalid output wire name: ${output}`);
  }
  if (seenOutputs.has(output)) {
    throw new Error(`Duplicate output wire: ${output}`);
  }
  seenOutputs.add(output);
  return parseGateLhs(lhs, output);
}

/** Parses AoC 2015 Day 7 wiring instructions into frozen polymorphic `CircuitGate`s. */
export function parseCircuitGates(input: string): readonly CircuitGate[] {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new Error('Circuit input must not be empty');
  }
  const seenOutputs = new Set<string>();
  return Object.freeze(lines.map((line) => parseGateLine(line, seenOutputs)));
}
