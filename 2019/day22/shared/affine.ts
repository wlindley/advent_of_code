import { extGcdBigInt, gcdBigInt } from '../../../shared/core';

export interface AffinePowStep {
  readonly bitIndex: number;
  readonly bitSet: boolean;
  readonly completedRepetitions: bigint;
  readonly powerOfTwoMap: AffineMap;
  readonly accumulatedMap: AffineMap;
}

/** Normalizes `value` into `[0, modulus - 1]` for a positive `modulus`. */
export function modPositive(value: bigint, modulus: bigint): bigint {
  if (modulus <= 0n) {
    throw new RangeError(`Modulus must be positive, got ${modulus}`);
  }
  const rem = value % modulus;
  return rem < 0n ? rem + modulus : rem;
}

/** Computes the modular multiplicative inverse of `value` modulo `modulus >= 2n`. */
export function modInverseBigInt(value: bigint, modulus: bigint): bigint {
  if (modulus < 2n) {
    throw new RangeError(`Modulus must be at least 2, got ${modulus}`);
  }
  const { gcd, x } = extGcdBigInt(modPositive(value, modulus), modulus);
  if (gcd !== 1n) {
    throw new RangeError(`Value ${value} is not invertible mod ${modulus}`);
  }
  return modPositive(x, modulus);
}

/** Immutable invertible affine bijection `f(x) = (a * x + b) mod modulus`. */
export class AffineMap {
  readonly a: bigint;
  readonly b: bigint;
  readonly modulus: bigint;

  constructor(a: bigint, b: bigint, modulus: bigint) {
    if (modulus < 2n) {
      throw new RangeError(`Modulus must be at least 2, got ${modulus}`);
    }
    const normA = modPositive(a, modulus);
    if (gcdBigInt(normA, modulus) !== 1n) {
      throw new RangeError(`Linear coefficient ${a} must be coprime to ${modulus}`);
    }
    this.a = normA;
    this.b = modPositive(b, modulus);
    this.modulus = modulus;
    Object.freeze(this);
  }

  static identity(modulus: bigint): AffineMap {
    return new AffineMap(1n, 0n, modulus);
  }

  get formula(): string {
    return `(${this.a}x + ${this.b}) mod ${this.modulus}`;
  }

  apply(x: bigint): bigint {
    return modPositive(this.a * x + this.b, this.modulus);
  }

  then(next: AffineMap): AffineMap {
    if (next.modulus !== this.modulus) {
      throw new RangeError(`Cannot compose maps with moduli ${this.modulus} and ${next.modulus}`);
    }
    return new AffineMap(next.a * this.a, next.a * this.b + next.b, this.modulus);
  }

  invert(): AffineMap {
    const invA = modInverseBigInt(this.a, this.modulus);
    return new AffineMap(invA, -invA * this.b, this.modulus);
  }

  powSteps(exponent: bigint): readonly AffinePowStep[] {
    if (exponent < 0n) throw new RangeError(`Exponent must be non-negative, got ${exponent}`);
    const steps: AffinePowStep[] = [];
    let acc = AffineMap.identity(this.modulus);
    let power: AffineMap = this;
    let remaining = exponent;
    let completed = 0n;
    let bitValue = 1n;
    let bitIndex = 0;
    while (remaining > 0n) {
      const bitSet = (remaining & 1n) === 1n;
      if (bitSet) {
        acc = acc.then(power);
        completed += bitValue;
      }
      steps.push(Object.freeze({ bitIndex, bitSet, completedRepetitions: completed, powerOfTwoMap: power, accumulatedMap: acc }));
      remaining >>= 1n;
      if (remaining > 0n) {
        power = power.then(power);
        bitValue <<= 1n;
        bitIndex += 1;
      }
    }
    return Object.freeze(steps);
  }

  pow(exponent: bigint): AffineMap {
    const steps = this.powSteps(exponent);
    const last = steps[steps.length - 1];
    if (last === undefined) {
      return AffineMap.identity(this.modulus);
    }
    return last.accumulatedMap;
  }

  equals(other: AffineMap): boolean {
    return this.a === other.a && this.b === other.b && this.modulus === other.modulus;
  }
}
