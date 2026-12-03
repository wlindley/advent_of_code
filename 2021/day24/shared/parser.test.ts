import { describe, expect, it } from 'vitest';
import { AluProgram, parseAluProgram } from './parser';

describe('ALU program parser', () => {
  it('parses instructions, trims CRLF/blank lines, normalizes -0, and counts inputs', () => {
    const raw = '\r\n  inp w  \r\n\r\nadd x -0\r\nmul y z\r\n  eql z -12\r\n';
    const program = parseAluProgram(raw);
    expect(Object.isFrozen(program)).toBe(true);
    expect(program.length).toBe(4);
    expect(program.inputCount).toBe(1);
    expect(program.instructions[0]).toEqual({ opcode: 'inp', target: 'w' });
    expect(program.instructions[1]).toEqual({
      opcode: 'add',
      target: 'x',
      operand: { kind: 'literal', value: 0 },
    });
    const addLit = program.instructions[1]!;
    if (addLit.opcode !== 'inp' && addLit.operand.kind === 'literal') {
      expect(Object.is(addLit.operand.value, 0)).toBe(true);
    }
    expect(program.instructions[2]).toEqual({
      opcode: 'mul',
      target: 'y',
      operand: { kind: 'register', register: 'z' },
    });
    expect(program.instructions[3]).toEqual({
      opcode: 'eql',
      target: 'z',
      operand: { kind: 'literal', value: -12 },
    });
  });

  it('rejects empty programs and malformed ALU lines', () => {
    expect(() => new AluProgram([])).toThrow();
    expect(() => parseAluProgram('   \n\r\n  ')).toThrow();
    expect(() => parseAluProgram('nop w 1')).toThrow();
    expect(() => parseAluProgram('inp w x')).toThrow();
    expect(() => parseAluProgram('add w')).toThrow();
    expect(() => parseAluProgram('inp a')).toThrow();
    expect(() => parseAluProgram('add a 1')).toThrow();
    expect(() => parseAluProgram('add w foo')).toThrow();
    expect(() => parseAluProgram('add w 1.5')).toThrow();
    expect(() => parseAluProgram('add w 99999999999999999')).toThrow();
  });
});
