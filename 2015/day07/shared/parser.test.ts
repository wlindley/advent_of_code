import { describe, expect, it } from 'vitest';
import { parseCircuitGates } from './parser';

describe('parseCircuitGates', () => {
  it('parses all six gate kinds with wire and literal atoms while skipping blank lines', () => {
    const gates = parseCircuitGates(`
      123 -> x

      x -> a
      NOT x -> h
      1 AND x -> d
      x OR 2 -> e
      x LSHIFT 2 -> f
      y RSHIFT 16 -> g
      456 -> y
    `);

    expect(gates).toHaveLength(8);
    expect(gates.map((g) => g.kind)).toEqual([
      'ASSIGN',
      'ASSIGN',
      'NOT',
      'AND',
      'OR',
      'LSHIFT',
      'RSHIFT',
      'ASSIGN',
    ]);
    expect(gates[0]?.dependencies).toEqual([]);
    expect(gates[0]?.expression).toBe('123 -> x');
    expect(gates[1]?.dependencies).toEqual(['x']);
    expect(gates[2]?.dependencies).toEqual(['x']);
    expect(gates[3]?.dependencies).toEqual(['x']);
    expect(gates[4]?.dependencies).toEqual(['x']);
    expect(gates[5]?.expression).toBe('x LSHIFT 2 -> f');
    expect(gates[6]?.expression).toBe('y RSHIFT 16 -> g');
  });

  it('deduplicates repeated wire dependencies within a single gate', () => {
    const [gate] = parseCircuitGates('x AND x -> d');
    expect(gate?.dependencies).toEqual(['x']);
  });

  it('rejects empty input, bad arrows, invalid wires, duplicates, and out-of-range uint16 literals', () => {
    expect(() => parseCircuitGates('   \n  \n ')).toThrow(/empty/i);
    expect(() => parseCircuitGates('123 => a')).toThrow(/arrow|invalid gate line/i);
    expect(() => parseCircuitGates('1 -> a -> b')).toThrow(/invalid gate line/i);
    expect(() => parseCircuitGates('1 -> A')).toThrow(/output wire/i);
    expect(() => parseCircuitGates('1 -> a\n2 -> a')).toThrow(/duplicate/i);
    expect(() => parseCircuitGates('65536 -> a')).toThrow(/uint16/i);
    expect(() => parseCircuitGates('-1 -> a')).toThrow(/atom/i);
    expect(() => parseCircuitGates('FOO x -> a')).toThrow(/invalid gate expression/i);
    expect(() => parseCircuitGates('x XOR y -> a')).toThrow(/invalid gate expression/i);
    expect(() => parseCircuitGates('a b c d -> e')).toThrow(/invalid gate expression/i);
  });
});
