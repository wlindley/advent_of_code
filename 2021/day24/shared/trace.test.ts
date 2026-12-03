import { describe, expect, it } from 'vitest';
import { EXAMPLE_MONAD_INPUT, EXAMPLE_PART1_ANSWER } from './example';
import { parseAluProgram } from './parser';
import { MAX_MODEL_POLICY } from './policy';
import { DEFAULT_MAX_TRACE_STEPS, traceMonad } from './trace';

describe('MONAD block-by-block ALU trace', () => {
  it('traces initial state and all 14 MONAD blocks with live base-26 stack decoding', () => {
    const program = parseAluProgram(EXAMPLE_MONAD_INPUT);
    const frames = traceMonad(program, MAX_MODEL_POLICY);

    expect(DEFAULT_MAX_TRACE_STEPS).toBe(15);
    expect(frames).toHaveLength(15);
    expect(Object.isFrozen(frames)).toBe(true);

    const f0 = frames[0]!;
    expect(Object.isFrozen(f0)).toBe(true);
    expect(f0.stepIndex).toBe(0);
    expect(f0.block).toBeNull();
    expect(f0.digit).toBeNull();
    expect(f0.activeConstraint).toBeNull();
    expect(f0.base26Stack).toEqual([]);
    expect(f0.digitsProcessed).toBe(0);
    expect(f0.totalBlocks).toBe(14);
    expect(f0.isComplete).toBe(false);
    expect(f0.isValidFinal).toBe(false);

    const f1 = frames[1]!;
    expect(f1.block?.index).toBe(0);
    expect(f1.block?.kind).toBe('push');
    expect(f1.digit).toBe(7);
    expect(f1.activeConstraint?.pushIndex).toBe(0);
    expect(f1.base26Stack).toEqual([15]);

    const f4 = frames[4]!;
    expect(f4.block?.index).toBe(3);
    expect(f4.block?.kind).toBe('pop');
    expect(f4.digit).toBe(9);
    expect(f4.activeConstraint?.popIndex).toBe(3);
    expect(f4.base26Stack).toEqual([]);

    const f14 = frames[14]!;
    expect(f14.stepIndex).toBe(14);
    expect(f14.digitsProcessed).toBe(14);
    expect(f14.isComplete).toBe(true);
    expect(f14.isValidFinal).toBe(true);
    expect(f14.state.z).toBe(0);
    expect(f14.solution.modelNumber).toBe(EXAMPLE_PART1_ANSWER);
  });

  it('samples trace frames when maxSteps is below 15 and rejects invalid maxSteps', () => {
    const program = parseAluProgram(EXAMPLE_MONAD_INPUT);
    const sampled = traceMonad(program, MAX_MODEL_POLICY, { maxSteps: 5 });

    expect(sampled).toHaveLength(5);
    expect(sampled[0]!.stepIndex).toBe(0);
    expect(sampled[4]!.stepIndex).toBe(14);
    expect(sampled[4]!.isValidFinal).toBe(true);

    expect(() => traceMonad(program, MAX_MODEL_POLICY, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => traceMonad(program, MAX_MODEL_POLICY, { maxSteps: -2 })).toThrow(RangeError);
  });
});
