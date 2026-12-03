import { describe, expect, it } from 'vitest';
import { formatInstruction, formatOperand, parseCoprocessorProgram } from './parser';

describe('2017 Day 23 parser', () => {
  it('formats register and immediate operands and instructions', () => {
    expect(formatOperand({ kind: 'reg', name: 'b' })).toBe('b');
    expect(formatOperand({ kind: 'imm', value: -17n })).toBe('-17');
    expect(formatInstruction({ op: 'set', reg: 'a', rhs: { kind: 'imm', value: 1n } })).toBe('set a 1');
    expect(
      formatInstruction({
        op: 'jnz',
        cond: { kind: 'reg', name: 'g' },
        offset: { kind: 'imm', value: -13n },
      }),
    ).toBe('jnz g -13');
  });

  it('parses valid instructions, blank lines, CRLF, and attaches compositeLoop when present', () => {
    const program = parseCoprocessorProgram('  set b 6 \r\n\r\n mul b -2\njnz 1 a\n');
    expect(program.instructions).toHaveLength(3);
    expect(program.formattedLines).toEqual(['set b 6', 'mul b -2', 'jnz 1 a']);
    expect(program.compositeLoop).toBeNull();
  });

  it('detects compositeLoop on the canonical 16-line pattern', () => {
    const raw = [
      'set f 1', 'set d 2', 'set e 2', 'set g d',
      'mul g e', 'sub g b', 'jnz g 2', 'set f 0',
      'sub e -1', 'set g e', 'sub g b', 'jnz g -8',
      'sub d -1', 'set g d', 'sub g b', 'jnz g -13',
    ].join('\n');
    const program = parseCoprocessorProgram(raw);
    expect(program.compositeLoop?.startIp).toBe(0);
    expect(program.compositeLoop?.exitIp).toBe(16);
  });

  it('rejects empty inputs, wrong arity, unknown opcodes, invalid registers, and bad operands', () => {
    expect(() => parseCoprocessorProgram('   \n  ')).toThrow();
    expect(() => parseCoprocessorProgram('set a')).toThrow();
    expect(() => parseCoprocessorProgram('set a 1 2')).toThrow();
    expect(() => parseCoprocessorProgram('add a 1')).toThrow();
    expect(() => parseCoprocessorProgram('set z 1')).toThrow();
    expect(() => parseCoprocessorProgram('set 1 2')).toThrow();
    expect(() => parseCoprocessorProgram('sub a foo')).toThrow();
    expect(() => parseCoprocessorProgram('jnz 1.5 2')).toThrow();
  });
});
