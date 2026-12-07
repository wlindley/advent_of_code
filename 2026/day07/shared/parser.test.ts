import { describe, expect, it } from 'vitest';
import {
  AbsoluteInstruction,
  MidpointInstruction,
  OffsetInstruction,
  requirePoint,
} from './instructions';
import { parseLocationManual } from './parser';
import { createPoint, formatPoint, type Point2D } from './types';

const EXAMPLE_INPUT = [
  'A is at 10606,13707',
  'B is +17,-161 from A',
  'C is -91,+60 from D',
  'E is at 10379,13888',
  'G is +0,-0 from H',
  'SHOVEL is between F and C',
  'F is at 9960,13817',
  'D is between E and B',
].join('\n');

describe('2026 day07 shared parser & instructions', () => {
  it('parses the official example while preserving all names and instructions', () => {
    const manual = parseLocationManual(EXAMPLE_INPUT);
    expect(Object.isFrozen(manual)).toBe(true);
    expect(manual.instructionCount).toBe(8);
    expect(manual.locationCount).toBe(9);
    expect(manual.names).toEqual(['A', 'B', 'C', 'D', 'E', 'G', 'H', 'SHOVEL', 'F']);
    expect(manual.rulesFor('SHOVEL')).toHaveLength(1);
    expect(manual.rulesFor('MISSING')).toEqual([]);
    expect(Object.isFrozen(manual.rulesFor('MISSING'))).toBe(true);
  });

  it('supports CRLF, blank lines, signed BigInts > 2^63, duplicate LHS, and undefined RHS', () => {
    const raw = [
      '',
      '  X is at -9223372036854775809,+100  ',
      'X is +5,-3 from UNDEFINED',
      '',
      'Y is between X and UNDEFINED',
      '',
    ].join('\r\n');
    const manual = parseLocationManual(raw);
    expect(manual.instructionCount).toBe(3);
    expect(manual.locationCount).toBe(3);
    expect(manual.rulesFor('X')).toHaveLength(2);
    expect(manual.rulesFor('UNDEFINED')).toHaveLength(0);
    expect(manual.instructions[0]?.lineIndex).toBe(2);
    expect(manual.instructions[1]?.lineIndex).toBe(3);
  });

  it('rejects empty inputs and malformed instruction lines', () => {
    expect(() => parseLocationManual('  \n\t\n ')).toThrow(/empty/i);
    expect(() => parseLocationManual('A is at 1,2\nBAD LINE')).toThrow(/line 2/i);
  });

  it('evaluates and formats Absolute, Offset, and Midpoint instructions cleanly', () => {
    const abs = new AbsoluteInstruction('A', createPoint(10n, -20n), 1);
    const off = new OffsetInstruction('B', 5n, -3n, 'A', 2);
    const mid = new MidpointInstruction('C', 'A', 'B', 3);

    expect(Object.isFrozen(abs)).toBe(true);
    expect(Object.isFrozen(off)).toBe(true);
    expect(Object.isFrozen(mid)).toBe(true);
    expect(abs.describe()).toBe('at 10,-20');
    expect(off.describe()).toBe('+5,-3 from A');
    expect(mid.describe()).toBe('between A & B');
    expect(formatPoint(createPoint(-1n, 2n))).toBe('-1,2');

    const map = new Map<string, Point2D>();
    expect(() => requirePoint(map, 'A')).toThrow(/A/);
    map.set('A', abs.evaluateForward());
    map.set('B', createPoint(14n, -26n));
    expect(off.evaluateForward(map)).toEqual({ x: 15n, y: -23n });
    expect(mid.evaluateForward(map)).toEqual({ x: 12n, y: -23n });
  });

  it('rejects non-integer midpoints when x or y sums are odd', () => {
    const map = new Map<string, Point2D>([
      ['A', createPoint(0n, 0n)],
      ['ODD_X', createPoint(1n, 2n)],
      ['ODD_Y', createPoint(2n, 3n)],
    ]);
    const badX = new MidpointInstruction('M1', 'A', 'ODD_X', 1);
    const badY = new MidpointInstruction('M2', 'A', 'ODD_Y', 2);
    expect(() => badX.evaluateForward(map)).toThrow(/non-integer midpoint/i);
    expect(() => badY.evaluateForward(map)).toThrow(/non-integer midpoint/i);
  });
});
