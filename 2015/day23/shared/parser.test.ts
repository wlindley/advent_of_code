import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MAX_EXEC_STEPS,
  ONE_INIT_POLICY,
  ZERO_INIT_POLICY,
  parseProgram,
} from './parser';

describe('2015 Day 23 parser', () => {
  it('exposes frozen init policies and default execution step limit', () => {
    expect(ZERO_INIT_POLICY).toEqual({
      mode: 'zero',
      label: 'Initial a = 0, b = 0',
      initialRegisters: { a: 0n, b: 0n },
    });
    expect(ONE_INIT_POLICY).toEqual({
      mode: 'one',
      label: 'Initial a = 1, b = 0',
      initialRegisters: { a: 1n, b: 0n },
    });
    expect(Object.isFrozen(ZERO_INIT_POLICY)).toBe(true);
    expect(Object.isFrozen(ZERO_INIT_POLICY.initialRegisters)).toBe(true);
    expect(Object.isFrozen(ONE_INIT_POLICY)).toBe(true);
    expect(DEFAULT_MAX_EXEC_STEPS).toBe(1_000_000);
  });

  it('parses all six opcodes with positive, zero, and negative offsets, CRLF, and extra whitespace', () => {
    const raw = [
      '  inc a  ',
      '',
      'tpl b\r',
      'hlf a',
      'jie b, +4',
      'jio a, -2',
      'jmp +0',
      'jmp -12',
    ].join('\n');

    const program = parseProgram(raw);
    expect(Object.isFrozen(program)).toBe(true);
    expect(program).toEqual([
      { op: 'inc', reg: 'a', raw: 'inc a' },
      { op: 'tpl', reg: 'b', raw: 'tpl b' },
      { op: 'hlf', reg: 'a', raw: 'hlf a' },
      { op: 'jie', reg: 'b', offset: 4, raw: 'jie b, +4' },
      { op: 'jio', reg: 'a', offset: -2, raw: 'jio a, -2' },
      { op: 'jmp', offset: 0, raw: 'jmp +0' },
      { op: 'jmp', offset: -12, raw: 'jmp -12' },
    ]);
    expect(Object.isFrozen(program[0])).toBe(true);
  });

  it('rejects empty or whitespace-only programs', () => {
    expect(() => parseProgram('')).toThrow(/at least one instruction/i);
    expect(() => parseProgram('   \n\r\n  ')).toThrow(/at least one instruction/i);
  });

  it('rejects malformed lines lacking operands or unknown opcodes', () => {
    expect(() => parseProgram('inc')).toThrow(/line 1/i);
    expect(() => parseProgram('dec a')).toThrow(/unknown opcode/i);
    expect(() => parseProgram('toString a')).toThrow(/unknown opcode/i);
  });

  it('rejects invalid register names', () => {
    expect(() => parseProgram('inc c')).toThrow(/invalid register/i);
    expect(() => parseProgram('hlf 1')).toThrow(/invalid register/i);
    expect(() => parseProgram('jie c, +2')).toThrow(/invalid register/i);
  });

  it('rejects offsets missing explicit sign, non-integer offsets, and overflowing offsets', () => {
    expect(() => parseProgram('jmp 4')).toThrow(/signed offset/i);
    expect(() => parseProgram('jmp +1.5')).toThrow(/signed offset/i);
    expect(() => parseProgram('jmp +abc')).toThrow(/signed offset/i);
    expect(() => parseProgram('jmp +99999999999999999999999')).toThrow(/safe integer/i);
  });

  it('rejects missing comma on conditional jumps and extra operand tokens', () => {
    expect(() => parseProgram('jie a +2')).toThrow(/comma/i);
    expect(() => parseProgram('jio b -3')).toThrow(/comma/i);
    expect(() => parseProgram('inc a b')).toThrow(/invalid register/i);
    expect(() => parseProgram('jmp +2 +3')).toThrow(/signed offset/i);
    expect(() => parseProgram('jio a, +2, +3')).toThrow(/signed offset/i);
  });
});
