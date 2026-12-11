import { describe, expect, it } from 'vitest';
import { parseInstruction, parseWarehouseProgram } from './parser';

describe('2026 day11 shared warehouse instruction parser', () => {
  it('parses add and reflect instructions with optional guards and bigints', () => {
    const program = parseWarehouseProgram([
      'acc = acc + 48 if acc < 460',
      '  acc = 1538 - acc  ',
      'acc = 114601567165700 - acc if acc > 57361803122274',
      'acc = acc + -8 if acc > 1554',
    ].join('\n'));

    expect(Object.isFrozen(program)).toBe(true);
    expect(program.instructions).toHaveLength(4);
    expect(program.instructions[0]).toEqual({
      index: 0,
      kind: 'add',
      operand: 48n,
      guard: { op: '<', threshold: 460n },
      raw: 'acc = acc + 48 if acc < 460',
    });
    expect(program.instructions[1]).toEqual({
      index: 1,
      kind: 'reflect',
      operand: 1538n,
      guard: null,
      raw: 'acc = 1538 - acc',
    });
    expect(program.instructions[2]?.operand).toBe(114601567165700n);
    expect(program.instructions[2]?.guard).toEqual({ op: '>', threshold: 57361803122274n });
    expect(program.instructions[3]?.operand).toBe(-8n);
  });

  it('rejects empty programs and malformed instructions', () => {
    expect(() => parseWarehouseProgram('  \n\t\n ')).toThrow(/empty/i);
    expect(() => parseInstruction('acc = acc * 2', 0)).toThrow(/invalid/i);
    expect(() => parseWarehouseProgram('acc = acc + 1 if acc == 1')).toThrow(/invalid/i);
  });
});
