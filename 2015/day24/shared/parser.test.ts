import { describe, expect, it } from 'vitest';
import { computeQuantumEntanglement, parsePackageWeights } from './parser';
import {
  FOUR_GROUP_POLICY,
  THREE_GROUP_POLICY,
  validatePartitionPolicy,
  type PartitionPolicy,
} from './types';

describe('2015 Day 24 parser and policy validation', () => {
  it('parses newline and CRLF-separated positive integer weights into a frozen array', () => {
    const weights = parsePackageWeights('  1\r\n2\n 3 \r\n11 \n');
    expect(weights).toEqual([1, 2, 3, 11]);
    expect(Object.isFrozen(weights)).toBe(true);
  });

  it('computes exact BigInt quantum entanglement beyond 64-bit integer range', () => {
    const qe = computeQuantumEntanglement([101, 103, 107, 109, 113, 127, 131, 137, 139, 149]);
    expect(qe).toBe(647208138850831221463n);
    expect(qe > 2n ** 63n).toBe(true);
  });

  it('rejects empty, malformed, zero, negative, non-integer, and overflowing inputs', () => {
    expect(() => parsePackageWeights('   \n\t ')).toThrow(/empty/i);
    expect(() => parsePackageWeights('1\n\n2')).toThrow(/invalid/i);
    expect(() => parsePackageWeights('1\n-3\n2')).toThrow(/invalid/i);
    expect(() => parsePackageWeights('1\n2.5\n3')).toThrow(/invalid/i);
    expect(() => parsePackageWeights('1\n0\n2')).toThrow(/positive safe integer/i);
    expect(() => parsePackageWeights('9007199254740993')).toThrow(/positive safe integer/i);
    expect(() => parsePackageWeights('9007199254740991\n2')).toThrow(/safe integer precision/i);
  });

  it('accepts valid 3-group and 4-group policies and rejects invalid policies', () => {
    expect(() => validatePartitionPolicy(THREE_GROUP_POLICY)).not.toThrow();
    expect(() => validatePartitionPolicy(FOUR_GROUP_POLICY)).not.toThrow();
    expect(Object.isFrozen(THREE_GROUP_POLICY)).toBe(true);
    expect(Object.isFrozen(THREE_GROUP_POLICY.compartmentLabels)).toBe(true);

    const lowCount: PartitionPolicy = {
      id: 'one',
      label: 'One',
      groupCount: 1,
      compartmentLabels: ['Only'],
    };
    const nonIntCount: PartitionPolicy = {
      id: 'frac',
      label: 'Frac',
      groupCount: 2.5,
      compartmentLabels: ['A', 'B'],
    };
    const labelMismatch: PartitionPolicy = {
      id: 'mismatch',
      label: 'Mismatch',
      groupCount: 3,
      compartmentLabels: ['A', 'B'],
    };

    expect(() => validatePartitionPolicy(lowCount)).toThrow(/integer >= 2/i);
    expect(() => validatePartitionPolicy(nonIntCount)).toThrow(/integer >= 2/i);
    expect(() => validatePartitionPolicy(labelMismatch)).toThrow(/compartmentLabels/i);
  });
});
