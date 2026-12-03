import { describe, expect, it } from 'vitest';
import { AffineMap, modInverseBigInt, modPositive } from './affine';

describe('affine modular arithmetic', () => {
  it('computes non-negative remainders and rejects non-positive moduli', () => {
    expect(modPositive(17n, 10n)).toBe(7n);
    expect(modPositive(-3n, 10n)).toBe(7n);
    expect(modPositive(-20n, 10n)).toBe(0n);
    expect(() => modPositive(5n, 0n)).toThrow(RangeError);
    expect(() => modPositive(5n, -4n)).toThrow(RangeError);
  });

  it('computes modular inverses and rejects invalid moduli or non-coprime values', () => {
    expect(modInverseBigInt(3n, 10n)).toBe(7n);
    expect(modInverseBigInt(-3n, 10n)).toBe(3n);
    expect(() => modInverseBigInt(1n, 1n)).toThrow(RangeError);
    expect(() => modInverseBigInt(2n, 10n)).toThrow(RangeError);
  });

  it('constructs frozen AffineMap instances and validates invariants', () => {
    const map = new AffineMap(-3n, 14n, 10n);
    expect(Object.isFrozen(map)).toBe(true);
    expect(map.a).toBe(7n);
    expect(map.b).toBe(4n);
    expect(map.modulus).toBe(10n);
    expect(map.formula).toBe('(7x + 4) mod 10');
    expect(map.apply(2n)).toBe(8n);
    expect(map.apply(-1n)).toBe(7n);
    expect(AffineMap.identity(10n).equals(new AffineMap(1n, 0n, 10n))).toBe(true);
    expect(() => new AffineMap(1n, 0n, 1n)).toThrow(RangeError);
    expect(() => new AffineMap(2n, 1n, 10n)).toThrow(RangeError);
  });

  it('composes, inverts, compares, and exponentiates affine maps', () => {
    const f = new AffineMap(3n, 5n, 11n);
    const g = new AffineMap(7n, 2n, 11n);
    const composed = f.then(g);
    for (let x = 0n; x < 11n; x += 1n) {
      expect(composed.apply(x)).toBe(g.apply(f.apply(x)));
    }
    expect(() => f.then(new AffineMap(3n, 5n, 13n))).toThrow(RangeError);

    const id = AffineMap.identity(11n);
    expect(f.then(f.invert()).equals(id)).toBe(true);
    expect(f.invert().then(f).equals(id)).toBe(true);
    expect(f.equals(g)).toBe(false);
    expect(f.equals(new AffineMap(3n, 6n, 11n))).toBe(false);
    expect(f.equals(new AffineMap(3n, 5n, 13n))).toBe(false);

    expect(() => f.powSteps(-1n)).toThrow(RangeError);
    expect(f.powSteps(0n)).toEqual([]);
    expect(f.pow(0n).equals(id)).toBe(true);

    const steps = f.powSteps(5n);
    expect(steps.map((s) => [s.bitIndex, s.bitSet, s.completedRepetitions])).toEqual([
      [0, true, 1n],
      [1, false, 1n],
      [2, true, 5n],
    ]);
    const fiveTimes = f.then(f).then(f).then(f).then(f);
    expect(f.pow(5n).equals(fiveTimes)).toBe(true);
    expect(f.pow(1n).equals(f)).toBe(true);
  });
});
