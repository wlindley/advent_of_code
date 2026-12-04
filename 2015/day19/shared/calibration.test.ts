import { describe, expect, it } from 'vitest';
import { parsePlantSpec } from './parser';
import {
  CALIBRATION_STRATEGY,
  countDistinctCalibrationMolecules,
  traceCalibration,
} from './calibration';

const EXAMPLE_RULES = 'H => HO\nH => OH\nO => HH';

describe('2015 Day 19 calibration', () => {
  it('counts 4 distinct molecules for HOH and 7 for HOHOHO', () => {
    const hoh = parsePlantSpec(`${EXAMPLE_RULES}\n\nHOH`);
    const hohoho = parsePlantSpec(`${EXAMPLE_RULES}\n\nHOHOHO`);

    expect(countDistinctCalibrationMolecules(hoh)).toBe(4);
    expect(countDistinctCalibrationMolecules(hohoho)).toBe(7);
  });

  it('handles character-agnostic molecules like H2O and overlapping matches like AA on AAA', () => {
    const h2o = parsePlantSpec('H => OO\n\nH2O');
    expect(countDistinctCalibrationMolecules(h2o)).toBe(1);
    expect(traceCalibration(h2o, 10)[0]!.result).toBe('OO2O');

    const aaa = parsePlantSpec('AA => B\n\nAAA');
    expect(countDistinctCalibrationMolecules(aaa)).toBe(2);
    const trace = traceCalibration(aaa, 10);
    expect(trace.map((s) => s.result)).toEqual(['BA', 'AB']);
    expect(trace.map((s) => s.isNew)).toEqual([true, true]);
  });

  it('returns 0 and a single frozen summary step when zero rules match', () => {
    const spec = parsePlantSpec('X => Y\n\nHOH');
    expect(countDistinctCalibrationMolecules(spec)).toBe(0);

    const trace = traceCalibration(spec, 10);
    expect(trace).toHaveLength(1);
    expect(Object.isFrozen(trace)).toBe(true);
    expect(Object.isFrozen(trace[0])).toBe(true);
    expect(trace[0]).toEqual({
      stepIndex: 0,
      applicationIndex: 0,
      totalApplications: 0,
      rule: { from: 'X', to: 'Y' },
      offset: 0,
      result: 'HOH',
      isNew: false,
      distinctCount: 0,
    });
  });

  it('samples trace frames up to maxSteps while preserving exact distinctCount', () => {
    const hohoho = parsePlantSpec(`${EXAMPLE_RULES}\n\nHOHOHO`);
    const full = traceCalibration(hohoho, 50);
    expect(full).toHaveLength(9);
    expect(full.some((s) => !s.isNew)).toBe(true);

    const sampled = traceCalibration(hohoho, 4);
    expect(sampled).toHaveLength(4);
    expect(sampled.map((s) => s.stepIndex)).toEqual([0, 1, 2, 3]);
    expect(sampled[0]!.applicationIndex).toBe(0);
    expect(sampled[sampled.length - 1]!.applicationIndex).toBe(8);
    expect(sampled[sampled.length - 1]!.distinctCount).toBe(7);
  });

  it('validates maxSteps and exposes CALIBRATION_STRATEGY', () => {
    const hoh = parsePlantSpec(`${EXAMPLE_RULES}\n\nHOH`);
    expect(() => traceCalibration(hoh, 0)).toThrow(RangeError);
    expect(() => traceCalibration(hoh, -2)).toThrow(RangeError);
    expect(() => traceCalibration(hoh, 1.5)).toThrow(RangeError);

    expect(CALIBRATION_STRATEGY.mode).toBe('part1');
    expect(CALIBRATION_STRATEGY.solve(hoh)).toBe('4');
    expect(CALIBRATION_STRATEGY.trace(hoh, 2)).toHaveLength(2);
  });
});
