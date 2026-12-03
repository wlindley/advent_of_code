import { describe, expect, it } from 'vitest';
import {
  buildMonadProgramSource,
  EXAMPLE_MONAD_INPUT,
  EXAMPLE_MONAD_SPECS,
  type MonadBlockSpec,
} from './example';
import {
  analyzeMonad,
  FIXED_BLOCK_TEMPLATE,
  formatInstruction,
  MONAD_BLOCK_LENGTH,
  MONAD_DIGIT_COUNT,
} from './monad';
import { parseAluProgram } from './parser';

function makeBalancedSpecs(
  override0: MonadBlockSpec,
  override1: MonadBlockSpec,
): MonadBlockSpec[] {
  const specs = [...EXAMPLE_MONAD_SPECS];
  specs[0] = override0;
  specs[3] = override1;
  return specs;
}

describe('MONAD structural analyzer', () => {
  it('extracts 14 blocks and 7 LIFO DigitConstraints sorted by pushIndex', () => {
    const program = parseAluProgram(EXAMPLE_MONAD_INPUT);
    const structure = analyzeMonad(program);

    expect(FIXED_BLOCK_TEMPLATE).toHaveLength(15);
    expect(MONAD_BLOCK_LENGTH).toBe(18);
    expect(MONAD_DIGIT_COUNT).toBe(14);
    expect(Object.isFrozen(structure)).toBe(true);
    expect(structure.digitCount).toBe(14);
    expect(structure.blocks[0]!.kind).toBe('push');
    expect(structure.blocks[2]!.kind).toBe('pop');
    expect(structure.constraints).toHaveLength(7);

    const pushIndices = structure.constraints.map((c) => c.pushIndex);
    expect(pushIndices).toEqual([0, 1, 4, 5, 7, 10, 11]);
    expect(structure.constraints[0]!.popIndex).toBe(3);
    expect(structure.constraints[0]!.delta).toBe(2);
    expect(structure.constraints[1]!.popIndex).toBe(2);
    expect(structure.constraints[1]!.delta).toBe(-5);
  });

  it('allows POP blocks with positive addX when constraint delta stays in [-8, 8]', () => {
    const specs = makeBalancedSpecs([1, 11, 2], [26, 3, 1]);
    const structure = analyzeMonad(parseAluProgram(buildMonadProgramSource(specs)));
    expect(structure.constraints[0]!.delta).toBe(5);
  });

  it('formats inp, register, and literal instructions cleanly', () => {
    expect(formatInstruction({ opcode: 'inp', target: 'w' })).toBe('inp w');
    expect(
      formatInstruction({
        opcode: 'add',
        target: 'x',
        operand: { kind: 'register', register: 'z' },
      }),
    ).toBe('add x z');
    expect(
      formatInstruction({
        opcode: 'mod',
        target: 'x',
        operand: { kind: 'literal', value: 26 },
      }),
    ).toBe('mod x 26');
  });

  it('rejects non-MONAD lengths, template mismatches, and invalid parameter slots', () => {
    expect(() => analyzeMonad(parseAluProgram('inp w'))).toThrow();

    const badSlot = EXAMPLE_MONAD_INPUT.replace('mul x 0', 'mul x 1');
    expect(() => analyzeMonad(parseAluProgram(badSlot))).toThrow();

    const badDivOp = EXAMPLE_MONAD_INPUT.replace('div z 1', 'mul z 1');
    expect(() => analyzeMonad(parseAluProgram(badDivOp))).toThrow();

    const regParam = EXAMPLE_MONAD_INPUT.replace('div z 1', 'div z w');
    expect(() => analyzeMonad(parseAluProgram(regParam))).toThrow();

    const badDivVal = buildMonadProgramSource(makeBalancedSpecs([2 as 1, 11, 8], [26, -6, 7]));
    expect(() => analyzeMonad(parseAluProgram(badDivVal))).toThrow();
  });

  it('rejects invalid addY, weak push addX, LIFO imbalance, and out-of-range deltas', () => {
    const negAddY = buildMonadProgramSource(makeBalancedSpecs([1, 11, -1], [26, -6, 7]));
    expect(() => analyzeMonad(parseAluProgram(negAddY))).toThrow();

    const bigAddY = buildMonadProgramSource(makeBalancedSpecs([1, 11, 17], [26, -6, 7]));
    expect(() => analyzeMonad(parseAluProgram(bigAddY))).toThrow();

    const weakPush = buildMonadProgramSource(makeBalancedSpecs([1, 9, 8], [26, -6, 7]));
    expect(() => analyzeMonad(parseAluProgram(weakPush))).toThrow();

    const underflow = [...EXAMPLE_MONAD_SPECS];
    underflow[0] = [26, -2, 4];
    expect(() => analyzeMonad(parseAluProgram(buildMonadProgramSource(underflow)))).toThrow();

    const unclosed = [...EXAMPLE_MONAD_SPECS];
    unclosed[13] = [1, 12, 2];
    expect(() => analyzeMonad(parseAluProgram(buildMonadProgramSource(unclosed)))).toThrow();

    const badDeltaLow = buildMonadProgramSource(makeBalancedSpecs([1, 11, 0], [26, -9, 7]));
    expect(() => analyzeMonad(parseAluProgram(badDeltaLow))).toThrow();

    const badDeltaHigh = buildMonadProgramSource(makeBalancedSpecs([1, 11, 10], [26, -1, 7]));
    expect(() => analyzeMonad(parseAluProgram(badDeltaHigh))).toThrow();
  });
});
