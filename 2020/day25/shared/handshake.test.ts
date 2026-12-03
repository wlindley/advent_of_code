import { describe, expect, it } from 'vitest';
import {
  EXAMPLE_HANDSHAKE_INPUT,
  HANDSHAKE_MODULUS,
  HandshakeKeys,
  INITIAL_SUBJECT,
  findDiscreteLog,
  modPow,
  parseHandshakeKeys,
  solveHandshake,
  traceHandshake,
} from './index';

function linearDiscreteLogOracle(base: number, target: number, modulus: number): number {
  let value = 1;
  for (let exp = 0; exp < modulus; exp += 1) {
    if (value === target) return exp;
    value = (value * base) % modulus;
  }
  throw new Error('No discrete log');
}

describe('2020 Day 25 shared handshake module', () => {
  it('solves the official example and verifies Diffie-Hellman symmetry', () => {
    const keys = parseHandshakeKeys(EXAMPLE_HANDSHAKE_INPUT);
    expect(keys.cardPublicKey).toBe(5764801);
    expect(keys.doorPublicKey).toBe(17807724);
    expect(Object.isFrozen(keys)).toBe(true);

    const res = solveHandshake(keys);
    expect(res.cardLoopSize).toBe(8);
    expect(res.doorLoopSize).toBe(11);
    expect(res.encryptionKey).toBe(14897079);
    expect(modPow(keys.cardPublicKey, res.doorLoopSize, HANDSHAKE_MODULUS)).toBe(res.encryptionKey);
  });

  it('handles loop size 0 (public key 1) and matches a linear oracle across small and full moduli', () => {
    const trivial = solveHandshake(new HandshakeKeys(1, 7));
    expect(trivial).toEqual({ cardLoopSize: 0, doorLoopSize: 1, encryptionKey: 1 });

    for (const target of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      expect(findDiscreteLog(2, target, 11)).toBe(linearDiscreteLogOracle(2, target, 11));
    }

    const sampleExps = [0, 1, 7, 4494, 4495, 4496, 12345, 98765];
    for (const exp of sampleExps) {
      const pub = modPow(INITIAL_SUBJECT, exp, HANDSHAKE_MODULUS);
      expect(findDiscreteLog(INITIAL_SUBJECT, pub, HANDSHAKE_MODULUS)).toBe(exp);
    }

    // Exercise negative base handling in modPow and multi-giant-step traces.
    expect(modPow(-2, 3, 11)).toBe(3);
    const largeKeys = new HandshakeKeys(
      modPow(INITIAL_SUBJECT, 9001, HANDSHAKE_MODULUS),
      modPow(INITIAL_SUBJECT, 13507, HANDSHAKE_MODULUS),
    );
    const largeRes = solveHandshake(largeKeys);
    expect(largeRes.cardLoopSize).toBe(9001);
    expect(largeRes.doorLoopSize).toBe(13507);
    expect(largeRes.encryptionKey).toBe(modPow(largeKeys.cardPublicKey, 13507, HANDSHAKE_MODULUS));
  });

  it('emits bounded multi-phase traces with default and explicit maxSteps', () => {
    const keys = parseHandshakeKeys(EXAMPLE_HANDSHAKE_INPUT);
    const full = traceHandshake(keys, undefined);
    expect(full[0]!.phase).toBe('baby');
    expect(full[full.length - 1]!.phase).toBe('derive');
    expect(full[full.length - 1]!.encryptionKey).toBe(14897079);

    const largeKeys = new HandshakeKeys(
      modPow(INITIAL_SUBJECT, 9001, HANDSHAKE_MODULUS),
      modPow(INITIAL_SUBJECT, 13507, HANDSHAKE_MODULUS),
    );
    const bounded = traceHandshake(largeKeys, 10);
    expect(bounded).toHaveLength(10);
    expect(bounded[9]!.encryptionKey).toBe(solveHandshake(largeKeys).encryptionKey);
  });

  it('rejects malformed inputs, out-of-range keys, unsolvable discrete logs, and invalid options', () => {
    expect(() => parseHandshakeKeys('')).toThrow(RangeError);
    expect(() => parseHandshakeKeys('5764801')).toThrow(RangeError);
    expect(() => parseHandshakeKeys('5764801\nabc')).toThrow(RangeError);
    expect(() => new HandshakeKeys(0, 7)).toThrow(RangeError);
    expect(() => new HandshakeKeys(HANDSHAKE_MODULUS, 7)).toThrow(RangeError);
    expect(() => new HandshakeKeys(1.5, 7)).toThrow(RangeError);
    expect(() => modPow(7, -1, 11)).toThrow(RangeError);
    expect(() => modPow(7, 2, 1)).toThrow(RangeError);
    // 6 has order 2 mod 7 (6^0=1, 6^1=6, 6^2=1), exercising baby-table duplicate retention and no-solution rejection.
    expect(findDiscreteLog(6, 6, 7)).toBe(1);
    expect(() => findDiscreteLog(6, 3, 7)).toThrow(RangeError);
    expect(() => traceHandshake(parseHandshakeKeys(EXAMPLE_HANDSHAKE_INPUT), 0)).toThrow(RangeError);
  });
});
