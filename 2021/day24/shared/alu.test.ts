import { describe, expect, it } from 'vitest';
import {
  type AluInstruction,
  AluState,
  BINARY_OPS,
  decodeBase26Stack,
  executeAluSlice,
  INITIAL_ALU_STATE,
  REGISTERS,
  runAluProgram,
} from './alu';

describe('alu state, ops, execution, and base-26 stack decoding', () => {
  it('constructs frozen AluState and normalizes -0 to +0', () => {
    expect(REGISTERS).toEqual(['w', 'x', 'y', 'z']);
    expect(Object.isFrozen(INITIAL_ALU_STATE)).toBe(true);

    const state = new AluState(-0, 2, -3, 4);
    expect(Object.is(state.w, 0)).toBe(true);
    expect(state.x).toBe(2);
    expect(state.y).toBe(-3);
    expect(state.z).toBe(4);
    expect(state.read('z')).toBe(4);

    const updated = state.withRegister('x', -0);
    expect(Object.is(updated.x, 0)).toBe(true);
    expect(updated.y).toBe(-3);
    expect(Object.isFrozen(updated)).toBe(true);

    expect(() => new AluState(1.5, 0, 0, 0)).toThrow(RangeError);
    expect(() => new AluState(0, Number.NaN, 0, 0)).toThrow(RangeError);
  });

  it('evaluates all binary opcodes and rejects invalid div/mod operands', () => {
    expect(BINARY_OPS.add(4, -9)).toBe(-5);
    expect(Object.is(BINARY_OPS.mul(-5, 0), 0)).toBe(true);
    expect(BINARY_OPS.div(7, 3)).toBe(2);
    expect(BINARY_OPS.div(-7, 3)).toBe(-2);
    expect(Object.is(BINARY_OPS.div(-1, 3), 0)).toBe(true);
    expect(BINARY_OPS.mod(29, 26)).toBe(3);
    expect(BINARY_OPS.eql(5, 5)).toBe(1);
    expect(BINARY_OPS.eql(5, 6)).toBe(0);

    expect(() => BINARY_OPS.div(5, 0)).toThrow(RangeError);
    expect(() => BINARY_OPS.mod(-1, 26)).toThrow(RangeError);
    expect(() => BINARY_OPS.mod(5, 0)).toThrow(RangeError);
    expect(() => BINARY_OPS.mod(5, -2)).toThrow(RangeError);
  });

  it('executes instruction slices and full programs with register and literal operands', () => {
    const program: readonly AluInstruction[] = [
      { opcode: 'inp', target: 'w' },
      { opcode: 'inp', target: 'x' },
      { opcode: 'mul', target: 'x', operand: { kind: 'literal', value: 3 } },
      { opcode: 'eql', target: 'x', operand: { kind: 'register', register: 'w' } },
      { opcode: 'add', target: 'z', operand: { kind: 'register', register: 'x' } },
    ];

    const slice = executeAluSlice(program, [6, 2], new AluState(0, 0, 0, 10));
    expect(slice.inputsConsumed).toBe(2);
    expect(slice.state.w).toBe(6);
    expect(slice.state.x).toBe(1);
    expect(slice.state.z).toBe(11);

    const full = runAluProgram(program, [6, 2]);
    expect(full.z).toBe(1);

    expect(() => executeAluSlice(program, [6], INITIAL_ALU_STATE)).toThrow(RangeError);
    expect(() => executeAluSlice(program, [1.2, 2], INITIAL_ALU_STATE)).toThrow(RangeError);
    expect(() => runAluProgram(program, [6, 2, 9])).toThrow(RangeError);
  });

  it('decodes non-negative z values as base-26 stack frames and rejects invalid z', () => {
    expect(decodeBase26Stack(0)).toEqual([]);
    expect(decodeBase26Stack(14)).toEqual([14]);
    expect(decodeBase26Stack(26 * (26 * 8 + 4) + 11)).toEqual([8, 4, 11]);
    expect(Object.isFrozen(decodeBase26Stack(26))).toBe(true);

    expect(() => decodeBase26Stack(-1)).toThrow(RangeError);
    expect(() => decodeBase26Stack(3.14)).toThrow(RangeError);
  });
});
