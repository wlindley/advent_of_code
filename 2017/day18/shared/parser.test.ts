import { describe, expect, it } from 'vitest';
import { formatInstruction, formatOperand, parseDuetProgram } from './parser';

describe('2017 Day 18 Duet parser', () => {
  it('parses all opcodes, CRLF/blank lines, sorted registers, and BigInt immediates', () => {
    const raw = [
      '',
      '  set p 9999999999999999999999  ',
      'add a -5\r',
      'mul a p',
      'mod a 7',
      'snd 42',
      'rcv a',
      'jgz a -2',
      '',
    ].join('\n');
    const prog = parseDuetProgram(raw);
    expect(Object.isFrozen(prog)).toBe(true);
    expect(Object.isFrozen(prog.instructions)).toBe(true);
    expect(Object.isFrozen(prog.registers)).toBe(true);
    expect(prog.registers).toEqual(['a', 'p']);
    expect(prog.instructions).toHaveLength(7);
    expect(prog.instructions[0]).toEqual({
      op: 'set',
      reg: 'p',
      rhs: { kind: 'imm', value: 9999999999999999999999n },
    });
    expect(prog.instructions.map(formatInstruction)).toEqual([
      'set p 9999999999999999999999',
      'add a -5',
      'mul a p',
      'mod a 7',
      'snd 42',
      'rcv a',
      'jgz a -2',
    ]);
  });

  it('formats register and immediate operands', () => {
    expect(formatOperand({ kind: 'reg', name: 'z' })).toBe('z');
    expect(formatOperand({ kind: 'imm', value: -12n })).toBe('-12');
  });

  it('rejects empty programs', () => {
    expect(() => parseDuetProgram('   \n  \r\n ')).toThrow(/empty/i);
  });

  it('rejects unknown opcodes', () => {
    expect(() => parseDuetProgram('jmp a 1')).toThrow(/unknown opcode/i);
  });

  it('rejects wrong arity for unary and binary opcodes', () => {
    expect(() => parseDuetProgram('snd')).toThrow(/expects 2 tokens/i);
    expect(() => parseDuetProgram('rcv a b')).toThrow(/expects 2 tokens/i);
    expect(() => parseDuetProgram('jgz a')).toThrow(/expects 3 tokens/i);
    expect(() => parseDuetProgram('set a')).toThrow(/expects 3 tokens/i);
  });

  it('rejects invalid register targets and malformed operands', () => {
    expect(() => parseDuetProgram('set 1 5')).toThrow(/invalid register/i);
    expect(() => parseDuetProgram('add aa 5')).toThrow(/invalid register/i);
    expect(() => parseDuetProgram('snd 1a')).toThrow(/invalid operand/i);
    expect(() => parseDuetProgram('jgz A 1')).toThrow(/invalid operand/i);
  });
});
