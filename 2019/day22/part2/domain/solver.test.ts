import { describe, expect, it } from 'vitest';
import { executeSolver, modInverseBigInt, modPositiveBigInt, modPowBigInt } from '../../../../shared/core';
import { CARD_AT_2020_POLICY, OFFICIAL_EXAMPLE_4 } from '../../shared';
import { solver } from './index';

const M = CARD_AT_2020_POLICY.deckSize;
const K = CARD_AT_2020_POLICY.repetitions;

/** Independent geometric-series oracle for f^{-K}(target) using modPowBigInt. */
function geometricInverseOracle(a: bigint, b: bigint, target: bigint): bigint {
  const aK = modPowBigInt(a, K, M);
  const bK = a === 1n
    ? modPositiveBigInt(b * K, M)
    : modPositiveBigInt(b * modPositiveBigInt(aK - 1n, M) * modInverseBigInt(a - 1n, M), M);
  return modPositiveBigInt((target - bK) * modInverseBigInt(aK, M), M);
}

describe('2019 Day 22 Part 2 solver', () => {
  it('matches the independent geometric-series oracle and round-trips forward F^K(card) === 2020', () => {
    const script = solver.parse(OFFICIAL_EXAMPLE_4);
    const singleRound = script.compose(M);
    const expected = geometricInverseOracle(singleRound.a, singleRound.b, 2020n);
    const result = executeSolver(solver, OFFICIAL_EXAMPLE_4);

    expect(result.answer).toBe(117607927195067n);
    expect(result.answer).toBe(expected);
    expect(singleRound.pow(K).apply(result.answer)).toBe(2020n);
  });

  it('handles pure-cut (a === 1) and pure-reverse (involution, odd K) scripts exactly', () => {
    const cutOnly = executeSolver(solver, 'cut 17');
    expect(cutOnly.answer).toBe(geometricInverseOracle(1n, -17n, 2020n));

    // K is odd, so reversing K times equals reversing once: card = M - 1 - 2020.
    const reverseOnly = executeSolver(solver, 'deal into new stack');
    expect(reverseOnly.answer).toBe(M - 1n - 2020n);
  });

  it('emits full and bounded exponentiation traces and rejects invalid scripts', () => {
    const script = solver.parse(OFFICIAL_EXAMPLE_4);
    const full = solver.trace(script);
    expect(full[0]?.phase).toBe('initial');
    expect(full[full.length - 1]?.phase).toBe('exponentiate');
    expect(solver.policy.evaluate(full[full.length - 1]!.map)).toBe(117607927195067n);

    const bounded = solver.trace(script, { maxSteps: 8 });
    expect(bounded).toHaveLength(8);
    expect(solver.policy.evaluate(bounded[7]!.map)).toBe(117607927195067n);

    expect(() => solver.parse('')).toThrow(RangeError);
    expect(() => solver.parse('bad op')).toThrow(SyntaxError);
    expect(() => solver.trace(script, { maxSteps: 0 })).toThrow(RangeError);
  });
});
