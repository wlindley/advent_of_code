import { describe, expect, it } from 'vitest';
import {
  ChronalCalibrationSolver,
  EXAMPLE_CALIBRATION_INPUT,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_ANSWER,
  FINAL_FREQUENCY_POLICY,
  FIRST_REPEAT_POLICY,
  FrequencyDrift,
  computeFinalFrequency,
  findFirstRepeatedFrequency,
  parseFrequencyDrift,
  traceFinalFrequency,
  traceFirstRepeat,
} from './index';

function bruteForceFirstRepeat(deltas: readonly number[], maxSteps: number): number | null {
  const seen = new Set<number>([0]);
  let freq = 0;
  for (let step = 1; step <= maxSteps; step += 1) {
    freq += deltas[(step - 1) % deltas.length]!;
    if (seen.has(freq)) return freq;
    seen.add(freq);
  }
  return null;
}

describe('FrequencyDrift and parser', () => {
  it('parses newline- and comma-separated signed integers and normalizes -0', () => {
    const drift = parseFrequencyDrift(' +1, -2,\n+3\r\n-0\n+1 ');
    expect(drift.deltas).toEqual([1, -2, 3, 0, 1]);
    expect(Object.is(drift.deltas[3], 0)).toBe(true);
    expect(drift.length).toBe(5);
    expect(drift.netDrift).toBe(3);
    expect(Object.isFrozen(drift)).toBe(true);
    expect(Object.isFrozen(drift.deltas)).toBe(true);
  });

  it('rejects empty, malformed, and unsafe-integer inputs', () => {
    expect(() => new FrequencyDrift([])).toThrow(RangeError);
    expect(() => new FrequencyDrift([1.5])).toThrow(RangeError);
    expect(() => parseFrequencyDrift('')).toThrow(RangeError);
    expect(() => parseFrequencyDrift('  \n , ')).toThrow(RangeError);
    expect(() => parseFrequencyDrift('+1\nabc')).toThrow(SyntaxError);
    expect(() => parseFrequencyDrift('999999999999999999999')).toThrow(RangeError);
  });
});

describe('computeFinalFrequency (Part 1)', () => {
  it('solves all official Part 1 examples', () => {
    expect(computeFinalFrequency(parseFrequencyDrift(EXAMPLE_CALIBRATION_INPUT))).toBe(Number(EXAMPLE_PART1_ANSWER));
    expect(computeFinalFrequency(parseFrequencyDrift('+1, +1, +1'))).toBe(3);
    expect(computeFinalFrequency(parseFrequencyDrift('+1, +1, -2'))).toBe(0);
    expect(computeFinalFrequency(parseFrequencyDrift('-1, -2, -3'))).toBe(-6);
  });
});

describe('findFirstRepeatedFrequency (Part 2 congruence-bucket algorithm)', () => {
  it('solves all official Part 2 examples', () => {
    expect(findFirstRepeatedFrequency(parseFrequencyDrift(EXAMPLE_CALIBRATION_INPUT))).toEqual({
      frequency: Number(EXAMPLE_PART2_ANSWER),
      repeatStep: 6,
    });
    expect(findFirstRepeatedFrequency(parseFrequencyDrift('+1, -1'))).toEqual({ frequency: 0, repeatStep: 2 });
    expect(findFirstRepeatedFrequency(parseFrequencyDrift('+3, +3, +4, -2, -4'))).toEqual({
      frequency: 10,
      repeatStep: 7,
    });
    expect(findFirstRepeatedFrequency(parseFrequencyDrift('-6, +3, +8, +5, -6'))).toEqual({
      frequency: 5,
      repeatStep: 12,
    });
    expect(findFirstRepeatedFrequency(parseFrequencyDrift('+7, +7, -2, -7, -4'))).toEqual({
      frequency: 14,
      repeatStep: 13,
    });
  });

  it('handles first-cycle repeats, negative net drift, huge cycles, and non-repeating sequences', () => {
    expect(findFirstRepeatedFrequency(parseFrequencyDrift('+4, -2, -2, +5'))).toEqual({
      frequency: 0,
      repeatStep: 3,
    });
    expect(findFirstRepeatedFrequency(parseFrequencyDrift('-3, -3, -4, +2, +4'))).toEqual({
      frequency: -10,
      repeatStep: 7,
    });
    const t0 = performance.now();
    const huge = findFirstRepeatedFrequency(parseFrequencyDrift('+100000\n-99999'));
    expect(huge).toEqual({ frequency: 100000, repeatStep: 200000 });
    expect(performance.now() - t0).toBeLessThan(2000);
    expect(() => findFirstRepeatedFrequency(parseFrequencyDrift('+1\n+2'))).toThrow(RangeError);
  });

  it('matches brute-force Set oracle across 20 seeded PRNG sequences', () => {
    let seed = 201801;
    const nextInt = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed % 21) - 10;
    };
    for (let trial = 0; trial < 20; trial += 1) {
      const deltas = Array.from({ length: 6 + (trial % 5) }, () => nextInt());
      const drift = new FrequencyDrift(deltas);
      const expected = bruteForceFirstRepeat(deltas, 5000);
      if (expected === null) {
        expect(() => findFirstRepeatedFrequency(drift)).toThrow(RangeError);
      } else {
        expect(findFirstRepeatedFrequency(drift).frequency).toBe(expected);
      }
    }
  });
});

describe('traces, policies, and ChronalCalibrationSolver', () => {
  it('traces Part 1 and Part 2 with full and bounded maxSteps and trailing history', () => {
    const drift = parseFrequencyDrift(EXAMPLE_CALIBRATION_INPUT);
    const full1 = traceFinalFrequency(drift, 20);
    expect(full1.length).toBe(5);
    expect(full1[0]).toEqual({
      stepIndex: 0,
      totalSteps: 4,
      cycle: 0,
      deltaIndex: -1,
      delta: 0,
      frequency: 0,
      repeated: false,
      history: [0],
    });
    expect(full1[4]?.frequency).toBe(3);
    expect(full1[4]?.history).toEqual([0, 1, -1, 2, 3]);

    const bounded1 = traceFinalFrequency(drift, 3);
    expect(bounded1.map((f) => f.stepIndex)).toEqual([0, 2, 4]);

    const full2 = traceFirstRepeat(drift, 20);
    expect(full2.length).toBe(7);
    expect(full2[5]?.repeated).toBe(false);
    expect(full2[6]?.repeated).toBe(true);
    expect(full2[6]?.frequency).toBe(2);
    expect(full2[6]?.delta).toBe(-2);

    const largeTrace = traceFirstRepeat(parseFrequencyDrift('+1000\n-999'), 60);
    expect(largeTrace.length).toBe(60);
    expect(largeTrace[59]?.history.length).toBe(48);
    expect(largeTrace[59]?.repeated).toBe(true);
  });

  it('wraps policies cleanly in ChronalCalibrationSolver and validates maxSteps', () => {
    const p1 = new ChronalCalibrationSolver(FINAL_FREQUENCY_POLICY);
    const p2 = new ChronalCalibrationSolver(FIRST_REPEAT_POLICY);
    expect(p1.policyLabel).toBe('Final Frequency');
    expect(p2.policyLabel).toBe('First Repeat');
    const drift = p1.parse(EXAMPLE_CALIBRATION_INPUT);
    expect(p1.solve(drift)).toBe(3);
    expect(p2.solve(drift)).toBe(2);
    expect(p1.trace(drift).length).toBe(5);
    expect(p2.trace(drift, { maxSteps: 4 }).length).toBe(4);
    expect(() => p1.trace(drift, { maxSteps: 0 })).toThrow(RangeError);
  });
});
