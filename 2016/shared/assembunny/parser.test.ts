import { describe, expect, it } from 'vitest';
import { formatInstruction, parseAssembunnyProgram } from './parser';
import type { AssembunnyInstruction } from './types';

describe('parseAssembunnyProgram', () => {
  it('parses all 6 opcodes with register and signed integer operands', () => {
    const program = parseAssembunnyProgram([
      'cpy 41 a',
      'cpy a d',
      'inc a',
      'dec b',
      'jnz c -2',
      'jnz 1 3',
      'tgl b',
      'tgl -1',
      'out a',
      'out 0',
    ].join('\n'));

    expect(program).toHaveLength(10);
    expect(program[0]).toEqual({
      op: 'cpy',
      arg1: { kind: 'lit', value: 41 },
      arg2: { kind: 'reg', reg: 'a' },
    });
    expect(program[4]).toEqual({
      op: 'jnz',
      arg1: { kind: 'reg', reg: 'c' },
      arg2: { kind: 'lit', value: -2 },
    });
    expect(program[6]).toEqual({ op: 'tgl', arg1: { kind: 'reg', reg: 'b' }, arg2: null });
    expect(program[8]).toEqual({ op: 'out', arg1: { kind: 'reg', reg: 'a' }, arg2: null });
  });

  it('tolerates CRLF, surrounding whitespace, and trailing newlines', () => {
    const program = parseAssembunnyProgram('\n  cpy 7 c \r\n inc c\r\n');
    expect(program).toHaveLength(2);
    expect(formatInstruction(program[0]!)).toBe('cpy 7 c');
    expect(formatInstruction(program[1]!)).toBe('inc c');
  });

  it('rejects empty or whitespace-only input and inner blank lines', () => {
    expect(() => parseAssembunnyProgram('')).toThrow();
    expect(() => parseAssembunnyProgram('   \n\t  ')).toThrow();
    expect(() => parseAssembunnyProgram('inc a\n\ndec a')).toThrow();
  });

  it('rejects unknown opcodes, wrong arity, and invalid operands', () => {
    expect(() => parseAssembunnyProgram('noop a')).toThrow();
    expect(() => parseAssembunnyProgram('cpy 1')).toThrow();
    expect(() => parseAssembunnyProgram('inc a b')).toThrow();
    expect(() => parseAssembunnyProgram('inc e')).toThrow();
    expect(() => parseAssembunnyProgram('cpy +1 a')).toThrow();
    expect(() => parseAssembunnyProgram('cpy 999999999999999999999 a')).toThrow();
  });

  it('rejects invalid static register destinations for cpy, inc, and dec', () => {
    expect(() => parseAssembunnyProgram('cpy a 5')).toThrow();
    expect(() => parseAssembunnyProgram('inc 1')).toThrow();
    expect(() => parseAssembunnyProgram('dec -3')).toThrow();
  });

  it('formats 1-arg and 2-arg instructions deterministically', () => {
    const inst1: AssembunnyInstruction = {
      op: 'tgl',
      arg1: { kind: 'reg', reg: 'd' },
      arg2: null,
    };
    const inst2: AssembunnyInstruction = {
      op: 'jnz',
      arg1: { kind: 'lit', value: 1 },
      arg2: { kind: 'lit', value: -4 },
    };
    expect(formatInstruction(inst1)).toBe('tgl d');
    expect(formatInstruction(inst2)).toBe('jnz 1 -4');
  });
});
