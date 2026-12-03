import { describe, expect, it } from 'vitest';
import {
  evaluateTrip,
  findMinimumSafeDelay,
  IMMEDIATE_SEVERITY_POLICY,
  PacketScannersSolver,
  SAFE_DELAY_POLICY,
  scannerPositionAt,
} from './firewall';
import { parseFirewallLayers } from './parser';

const EXAMPLE_INPUT = ['0: 3', '1: 2', '4: 4', '6: 4'].join('\n');

function simulateScannerBounce(range: number, maxTime: number): number[] {
  if (range === 1) return Array.from({ length: maxTime + 1 }, () => 0);
  const positions: number[] = [];
  let pos = 0;
  let dir = 1;
  for (let t = 0; t <= maxTime; t += 1) {
    positions.push(pos);
    if (pos === range - 1) dir = -1;
    else if (pos === 0) dir = 1;
    pos += dir;
  }
  return positions;
}

describe('scannerPositionAt', () => {
  it('matches step-by-step bounce simulation for ranges 1..6 and t = 0..40', () => {
    for (let range = 1; range <= 6; range += 1) {
      const period = range === 1 ? 1 : 2 * (range - 1);
      const expected = simulateScannerBounce(range, 40);
      for (let t = 0; t <= 40; t += 1) {
        expect(scannerPositionAt(range, period, t)).toBe(expected[t]);
      }
    }
  });
});

describe('evaluateTrip and findMinimumSafeDelay', () => {
  it('computes official example severity (24) and minimum safe delay (10)', () => {
    const layers = parseFirewallLayers(EXAMPLE_INPUT);
    const immediate = evaluateTrip(layers, 0);
    expect(immediate).toEqual({ delay: 0, caughtDepths: [0, 6], severity: 24, isCaught: true });
    expect(Object.isFrozen(immediate)).toBe(true);
    expect(findMinimumSafeDelay(layers)).toBe(10);
    expect(evaluateTrip(layers, 10)).toEqual({
      delay: 10, caughtDepths: [], severity: 0, isCaught: false,
    });
  });

  it('treats depth-0-only catch (severity 0) as caught and delays to 1', () => {
    const layers = parseFirewallLayers('0: 2');
    const trip0 = evaluateTrip(layers, 0);
    expect(trip0.severity).toBe(0);
    expect(trip0.isCaught).toBe(true);
    expect(trip0.caughtDepths).toEqual([0]);
    expect(findMinimumSafeDelay(layers)).toBe(1);
  });

  it('throws when no safe delay exists (range = 1 or all residues blocked)', () => {
    expect(() => findMinimumSafeDelay(parseFirewallLayers('2: 1'))).toThrow();
    expect(() => findMinimumSafeDelay(parseFirewallLayers('0: 2\n1: 2'))).toThrow();
  });

  it('rejects empty layers and invalid delays', () => {
    const layers = parseFirewallLayers('0: 3');
    expect(() => evaluateTrip([], 0)).toThrow();
    expect(() => findMinimumSafeDelay([])).toThrow();
    expect(() => evaluateTrip(layers, -1)).toThrow();
    expect(() => evaluateTrip(layers, 1.5)).toThrow();
  });
});

describe('PacketScannersSolver and policies', () => {
  it('solves and traces both IMMEDIATE_SEVERITY_POLICY and SAFE_DELAY_POLICY', () => {
    const part1 = new PacketScannersSolver(IMMEDIATE_SEVERITY_POLICY);
    const part2 = new PacketScannersSolver(SAFE_DELAY_POLICY);
    expect(part1.mode).toBe('immediate-severity');
    expect(part1.policyLabel).toBe('Trip Severity');
    expect(part2.mode).toBe('safe-delay');
    expect(part2.policyLabel).toBe('Safe Delay');

    const layers = part1.parse(EXAMPLE_INPUT);
    expect(part1.solve(layers)).toBe(24);
    expect(part2.solve(layers)).toBe(10);

    const p1Full = part1.trace(layers);
    expect(p1Full).toHaveLength(7);
    expect(p1Full[0]!.caughtSoFar).toEqual([0]);
    expect(p1Full[6]!.severitySoFar).toBe(24);
    expect(p1Full[6]!.layers.find((l) => l.depth === 6)?.caughtHere).toBe(true);

    const p1Sampled4 = part1.trace(layers, { maxSteps: 4 });
    expect(p1Sampled4).toHaveLength(4);
    expect(p1Sampled4[0]!.packetDepth).toBe(0);
    expect(p1Sampled4[3]!.packetDepth).toBe(6);

    const p1Single = part1.trace(layers, { maxSteps: 1 });
    expect(p1Single).toHaveLength(1);
    expect(p1Single[0]!.packetDepth).toBe(6);

    const p2Trace = part2.trace(layers, { maxSteps: 4 });
    expect(p2Trace).toHaveLength(4);
    expect(p2Trace[3]!.delay).toBe(10);
    expect(p2Trace[3]!.caughtSoFar).toEqual([]);
    expect(p2Trace[3]!.severitySoFar).toBe(0);

    expect(() => part1.trace(layers, { maxSteps: 0 })).toThrow();
  });
});
