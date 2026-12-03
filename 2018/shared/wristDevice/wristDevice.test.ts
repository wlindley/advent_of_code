import { describe, expect, it } from 'vitest';
import {
  OPCODE_NAMES,
  OPCODE_SPECS,
  IpProgram,
  SymbolicInstruction,
  applyInstructionInPlace,
  isOpcodeName,
  parseIpProgram,
  stepIpProgram,
  tryExecuteInstruction,
  type OpcodeName,
} from './index';

describe('wristDevice opcodes', () => {
  it('exposes 16 opcode names and validates them via isOpcodeName', () => {
    expect(OPCODE_NAMES).toHaveLength(16);
    expect(new Set(OPCODE_NAMES).size).toBe(16);
    for (const op of OPCODE_NAMES) {
      expect(isOpcodeName(op)).toBe(true);
    }
    expect(isOpcodeName('noop')).toBe(false);
    expect(isOpcodeName('')).toBe(false);
    expect(isOpcodeName('ADDR')).toBe(false);
  });

  it('executes arithmetic, bitwise (unsigned 32-bit), and assignment opcodes', () => {
    const regs = [10, 3, 7, 0] as const;
    const cases: ReadonlyArray<readonly [OpcodeName, number, number, number, readonly number[]]> = [
      ['addr', 0, 1, 3, [10, 3, 7, 13]],
      ['addi', 0, 5, 3, [10, 3, 7, 15]],
      ['mulr', 0, 1, 3, [10, 3, 7, 30]],
      ['muli', 1, 4, 3, [10, 3, 7, 12]],
      ['banr', 0, 1, 3, [10, 3, 7, 2]],
      ['bani', 0, 6, 3, [10, 3, 7, 2]],
      ['borr', 0, 1, 3, [10, 3, 7, 11]],
      ['bori', 1, 4, 3, [10, 3, 7, 7]],
      ['setr', 2, 99, 3, [10, 3, 7, 7]],
      ['seti', 99, 99, 2, [10, 3, 99, 0]],
    ];

    for (const [op, a, b, c, expected] of cases) {
      const result = tryExecuteInstruction(op, a, b, c, regs);
      expect(result).toEqual(expected);
      expect(Object.isFrozen(result)).toBe(true);
    }
    expect(regs).toEqual([10, 3, 7, 0]);

    // Unsigned 32-bit bitwise operations keep bit 31 non-negative.
    expect(tryExecuteInstruction('bori', 0, 0x80000000, 1, [1, 0, 0, 0])).toEqual([1, 0x80000001, 0, 0]);
    expect(tryExecuteInstruction('bani', 0, 0x80000001, 1, [0x80000003, 0, 0, 0])).toEqual([
      0x80000003,
      0x80000001,
      0,
      0,
    ]);
  });

  it('evaluates both true and false branches of all 6 comparison opcodes', () => {
    const regs = [5, 5, 2, 9] as const;
    const cases: ReadonlyArray<readonly [OpcodeName, number, number, number, number]> = [
      ['gtir', 6, 0, 3, 1],
      ['gtir', 5, 0, 3, 0],
      ['gtri', 0, 4, 3, 1],
      ['gtri', 0, 5, 3, 0],
      ['gtrr', 0, 2, 3, 1],
      ['gtrr', 2, 0, 3, 0],
      ['eqir', 5, 0, 3, 1],
      ['eqir', 4, 0, 3, 0],
      ['eqri', 0, 5, 3, 1],
      ['eqri', 0, 6, 3, 0],
      ['eqrr', 0, 1, 3, 1],
      ['eqrr', 0, 2, 3, 0],
    ];

    for (const [op, a, b, c, expectedC] of cases) {
      const result = tryExecuteInstruction(op, a, b, c, regs);
      expect(result?.[3]).toBe(expectedC);
    }
  });

  it('enforces operand-mode register bounds for tryExecuteInstruction and applyInstructionInPlace', () => {
    expect(OPCODE_SPECS.seti.readsRegA).toBe(false);
    expect(OPCODE_SPECS.seti.readsRegB).toBe(false);
    expect(OPCODE_SPECS.setr.readsRegA).toBe(true);
    expect(OPCODE_SPECS.setr.readsRegB).toBe(false);

    const regs = [1, 2, 3, 4];
    expect(tryExecuteInstruction('setr', 99, 0, 2, regs)).toBeNull();
    expect(tryExecuteInstruction('addr', 0, 4, 2, regs)).toBeNull();
    expect(tryExecuteInstruction('seti', 99, 99, -1, regs)).toBeNull();
    expect(tryExecuteInstruction('seti', 99, 99, 1.5, regs)).toBeNull();

    const mutable = [1, 2, 3, 4];
    applyInstructionInPlace('addi', 1, 10, 3, mutable);
    expect(mutable).toEqual([1, 2, 3, 12]);
    expect(() => applyInstructionInPlace('gtrr', 0, 4, 1, mutable)).toThrow(RangeError);
  });
});

describe('wristDevice IpProgram execution', () => {
  const SAMPLE_PROGRAM = [
    '#ip 0',
    'seti 5 0 1',
    'seti 6 0 2',
    'addi 0 1 0',
    'addr 1 2 3',
    'setr 1 0 0',
    'seti 8 0 4',
    'seti 9 0 5',
  ].join('\n');

  it('parses #ip programs and steps instructions including IP writes and halting', () => {
    const program = parseIpProgram(SAMPLE_PROGRAM, 6);
    expect(Object.isFrozen(program)).toBe(true);
    expect(program.ipRegister).toBe(0);
    expect(program.registerCount).toBe(6);
    expect(program.length).toBe(7);

    const regs = [0, 0, 0, 0, 0, 0];
    let ip = 0;
    const seenIps: number[] = [];
    while (ip >= 0 && ip < program.length) {
      seenIps.push(ip);
      ip = stepIpProgram(program, regs, ip);
    }

    expect(seenIps).toEqual([0, 1, 2, 4, 6]);
    expect(ip).toBe(7);
    // Out-of-bounds ip halts immediately without mutating registers.
    expect(stepIpProgram(program, regs, -1)).toBe(-1);
    expect(stepIpProgram(program, regs, 7)).toBe(7);
    expect(regs).toEqual([6, 5, 6, 0, 0, 9]);
  });

  it('rejects invalid programs, instructions, and runtime register lengths', () => {
    expect(() => new SymbolicInstruction('addi', 0.5, 1, 2)).toThrow(RangeError);
    expect(() => new IpProgram(0, [], 0)).toThrow(RangeError);
    expect(() => new IpProgram(6, [], 6)).toThrow(RangeError);
    expect(() => parseIpProgram(SAMPLE_PROGRAM, 0)).toThrow(RangeError);
    expect(() => parseIpProgram('   \n  ', 6)).toThrow(SyntaxError);
    expect(() => parseIpProgram('seti 0 0 0', 6)).toThrow(SyntaxError);
    expect(() => parseIpProgram('#ip 6\nseti 0 0 0', 6)).toThrow(RangeError);
    expect(() => parseIpProgram('#ip 0\n', 6)).toThrow(SyntaxError);
    expect(() => parseIpProgram('#ip 0\nbad line', 6)).toThrow(SyntaxError);
    expect(() => parseIpProgram('#ip 0\nnoop 0 0 0', 6)).toThrow(SyntaxError);

    const program = parseIpProgram('#ip 0\naddr 0 6 1', 6);
    expect(() => stepIpProgram(program, [0, 0], 0)).toThrow(RangeError);
    expect(() => stepIpProgram(program, [0, 0, 0, 0, 0, 0], 0)).toThrow(RangeError);
  });
});
