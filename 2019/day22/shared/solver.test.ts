import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  ForwardPositionPolicy,
  InverseCardPolicy,
  OFFICIAL_EXAMPLE_4,
  OFFICIAL_EXAMPLE_4_PART1_ANSWER,
  TRACK_CARD_2019_POLICY,
} from './policy';
import { ShuffleSolver } from './solver';

describe('ShuffleSolver', () => {
  it('solves single-round Part 1 scripts via executeSolver', () => {
    const solver = new ShuffleSolver(TRACK_CARD_2019_POLICY);
    expect(Object.isFrozen(solver)).toBe(true);
    const result = executeSolver(solver, OFFICIAL_EXAMPLE_4);
    expect(result.answer).toBe(OFFICIAL_EXAMPLE_4_PART1_ANSWER);
  });

  it('solves multi-repetition inverse scripts', () => {
    const policy = new InverseCardPolicy(11n, 5n, 4n);
    const solver = new ShuffleSolver(policy);
    const script = solver.parse('deal with increment 3\ncut 2\ndeal into new stack');
    const oneRound = script.compose(11n);
    const fiveRounds = oneRound.then(oneRound).then(oneRound).then(oneRound).then(oneRound);
    expect(solver.solve(script)).toBe(fiveRounds.invert().apply(4n));
  });

  it('emits bounded initial and compose trace frames for single-repetition policies', () => {
    const policy = new ForwardPositionPolicy(11n, 1n, 3n);
    const solver = new ShuffleSolver(policy);
    const script = solver.parse(OFFICIAL_EXAMPLE_4);

    const fullTrace = solver.trace(script);
    expect(fullTrace.length).toBe(11);
    expect(fullTrace[0]?.phase).toBe('initial');
    expect(fullTrace[0]?.completedRepetitions).toBe(0n);
    expect(fullTrace[0]?.bitIndex).toBeNull();
    expect(fullTrace[0]?.bitSet).toBeNull();
    expect(fullTrace.slice(1).every((f) => f.phase === 'compose')).toBe(true);
    expect(fullTrace[10]?.completedRepetitions).toBe(1n);
    expect(policy.evaluate(fullTrace[10]!.map)).toBe(solver.solve(script));

    const sampled = solver.trace(script, { maxSteps: 4 });
    expect(sampled.length).toBe(4);
    expect(sampled[0]?.stepIndex).toBe(0);
    expect(sampled[0]?.totalSteps).toBe(4);
    expect(sampled[0]?.phase).toBe('initial');
    expect(sampled[3]?.stepIndex).toBe(3);
    expect(policy.evaluate(sampled[3]!.map)).toBe(solver.solve(script));
    expect(() => solver.trace(script, { maxSteps: 0 })).toThrow(RangeError);
  });

  it('emits exponentiate frames when repetitions > 1 and preserves final frame when sampled', () => {
    const policy = new InverseCardPolicy(11n, 5n, 4n);
    const solver = new ShuffleSolver(policy);
    const script = solver.parse('deal with increment 3\ncut 2');

    const frames = solver.trace(script);
    // 1 initial + 2 compose + 3 powSteps (5 = 101_2)
    expect(frames.length).toBe(6);
    expect(frames.map((f) => f.phase)).toEqual([
      'initial',
      'compose',
      'compose',
      'exponentiate',
      'exponentiate',
      'exponentiate',
    ]);
    expect(frames[3]?.bitIndex).toBe(0);
    expect(frames[3]?.bitSet).toBe(true);
    expect(frames[3]?.completedRepetitions).toBe(1n);
    expect(frames[4]?.bitIndex).toBe(1);
    expect(frames[4]?.bitSet).toBe(false);
    expect(frames[4]?.completedRepetitions).toBe(1n);
    expect(frames[5]?.bitIndex).toBe(2);
    expect(frames[5]?.bitSet).toBe(true);
    expect(frames[5]?.completedRepetitions).toBe(5n);
    expect(policy.evaluate(frames[5]!.map)).toBe(solver.solve(script));

    const singleFrame = solver.trace(script, { maxSteps: 1 });
    expect(singleFrame.length).toBe(1);
    expect(singleFrame[0]?.phase).toBe('exponentiate');
    expect(policy.evaluate(singleFrame[0]!.map)).toBe(solver.solve(script));
  });
});
