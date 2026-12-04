import { describe, expect, it } from 'vitest';
import { ClosedInterval, IntervalUnion } from '../../../shared/core';
import {
  ALLOWED_IP_COUNT_POLICY,
  FirewallSolver,
  LOWEST_ALLOWED_IP_POLICY,
  findAllowedGaps,
  formatIpv4Dotted,
} from './firewall';
import { MAX_IPV4 } from './types';

const EXAMPLE_INPUT = '5-8\n0-2\n4-7';

describe('formatIpv4Dotted', () => {
  it('formats 0, standard IPv4 values, and MAX_IPV4', () => {
    expect(formatIpv4Dotted(0n)).toBe('0.0.0.0');
    expect(formatIpv4Dotted(0x0a00012an)).toBe('10.0.1.42');
    expect(formatIpv4Dotted(MAX_IPV4)).toBe('255.255.255.255');
  });

  it('rejects negative or > MAX_IPV4 addresses', () => {
    expect(() => formatIpv4Dotted(-1n)).toThrow(RangeError);
    expect(() => formatIpv4Dotted(MAX_IPV4 + 1n)).toThrow(RangeError);
  });
});

describe('findAllowedGaps', () => {
  it('handles empty union, leading/interior/trailing gaps, and full block', () => {
    expect(findAllowedGaps(new IntervalUnion([]), 9n)).toEqual([new ClosedInterval(0n, 9n)]);

    const exampleUnion = new IntervalUnion([
      new ClosedInterval(5n, 8n),
      new ClosedInterval(0n, 2n),
      new ClosedInterval(4n, 7n),
    ]);
    expect(findAllowedGaps(exampleUnion, 9n)).toEqual([
      new ClosedInterval(3n, 3n),
      new ClosedInterval(9n, 9n),
    ]);

    const leadingUnion = new IntervalUnion([new ClosedInterval(2n, 5n)]);
    expect(findAllowedGaps(leadingUnion, 5n)).toEqual([new ClosedInterval(0n, 1n)]);

    const fullUnion = new IntervalUnion([new ClosedInterval(0n, 9n)]);
    expect(findAllowedGaps(fullUnion, 9n)).toEqual([]);
  });

  it('ignores intervals starting past maxIp and rejects negative maxIp', () => {
    const union = new IntervalUnion([new ClosedInterval(0n, 2n), new ClosedInterval(12n, 15n)]);
    expect(findAllowedGaps(union, 9n)).toEqual([new ClosedInterval(3n, 9n)]);
    expect(() => findAllowedGaps(union, -1n)).toThrow(RangeError);
  });
});

describe('Firewall policies and FirewallSolver', () => {
  it('solves the official example for both lowest-IP and allowed-count policies', () => {
    const lowestSolver = new FirewallSolver(LOWEST_ALLOWED_IP_POLICY, 9n);
    const countSolver = new FirewallSolver(ALLOWED_IP_COUNT_POLICY, 9n);
    const input = lowestSolver.parse(EXAMPLE_INPUT);

    expect(lowestSolver.solve(input)).toBe('3');
    expect(countSolver.solve(input)).toBe('2');

    const fullRangeCount = new FirewallSolver(ALLOWED_IP_COUNT_POLICY, MAX_IPV4);
    expect(fullRangeCount.solve(fullRangeCount.parse(EXAMPLE_INPUT))).toBe('4294967288');
  });

  it('returns 0 when 0 is unblocked and coalesces touching or equal-start ranges', () => {
    const solver = new FirewallSolver(LOWEST_ALLOWED_IP_POLICY, 9n);
    expect(solver.solve(solver.parse('1-5'))).toBe('0');
    expect(solver.solve(solver.parse('0-3\n4-6'))).toBe('7');
    const equalStartFrames = solver.trace(solver.parse('1-4\n1-6'));
    expect(equalStartFrames[2]!.lowestAllowed).toBe(0n);
    expect(equalStartFrames[2]!.mergedCount).toBe(1);
  });

  it('throws RangeError for lowest policy when all IPs are blocked, while count returns 0', () => {
    const lowestSolver = new FirewallSolver(LOWEST_ALLOWED_IP_POLICY, 9n);
    const countSolver = new FirewallSolver(ALLOWED_IP_COUNT_POLICY, 9n);
    const blockedInput = lowestSolver.parse('0-4\n5-9');

    expect(() => lowestSolver.solve(blockedInput)).toThrow(RangeError);
    expect(countSolver.solve(blockedInput)).toBe('0');
  });

  it('validates maxIp and rules exceeding maxIp', () => {
    expect(() => new FirewallSolver(LOWEST_ALLOWED_IP_POLICY, -1n)).toThrow(RangeError);
    const smallSolver = new FirewallSolver(LOWEST_ALLOWED_IP_POLICY, 9n);
    expect(() => smallSolver.parse('0-10')).toThrow(RangeError);
    expect(() => smallSolver.solve({ rules: [new ClosedInterval(0n, 10n)] })).toThrow(RangeError);
  });

  it('emits full, sampled, and single-step traces cleanly and validates maxSteps', () => {
    const solver = new FirewallSolver(LOWEST_ALLOWED_IP_POLICY, 9n);
    const parsed = solver.parse(EXAMPLE_INPUT);

    const fullFrames = solver.trace(parsed);
    expect(fullFrames).toHaveLength(4);
    expect(fullFrames[0]!.processedRules).toBe(0);
    expect(fullFrames[0]!.currentRule).toBeNull();
    expect(fullFrames[0]!.lowestAllowed).toBe(0n);
    expect(fullFrames[1]!.processedRules).toBe(1);
    expect(fullFrames[1]!.currentRule).toEqual(new ClosedInterval(0n, 2n));
    expect(fullFrames[3]!.processedRules).toBe(3);
    expect(fullFrames[3]!.mergedCount).toBe(2);
    expect(fullFrames[3]!.blockedCount).toBe(8n);
    expect(fullFrames[3]!.allowedCount).toBe(2n);
    expect(fullFrames[3]!.lowestAllowed).toBe(3n);

    const defaultOptFrames = solver.trace(parsed, {});
    expect(defaultOptFrames).toHaveLength(4);

    const sampledFrames = solver.trace(parsed, { maxSteps: 2 });
    expect(sampledFrames).toHaveLength(2);
    expect(sampledFrames[0]!.processedRules).toBe(0);
    expect(sampledFrames[1]!.processedRules).toBe(3);

    const blockedFrames = solver.trace(solver.parse('0-9'), { maxSteps: 1 });
    expect(blockedFrames).toHaveLength(1);
    expect(blockedFrames[0]!.lowestAllowed).toBeNull();
    expect(blockedFrames[0]!.allowedGaps).toEqual([]);

    expect(() => solver.trace(parsed, { maxSteps: 0 })).toThrow(RangeError);
  });
});
