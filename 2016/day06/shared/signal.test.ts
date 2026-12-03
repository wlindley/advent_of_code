import { describe, expect, it } from 'vitest';
import { LEAST_COMMON_POLICY, MOST_COMMON_POLICY, RepetitionCodeSolver } from './signal';

const EXAMPLE_INPUT = [
  'eedadn',
  'drvtee',
  'eandsr',
  'raavrd',
  'atevrs',
  'tsrnev',
  'sdttsa',
  'rasrtv',
  'nssdts',
  'ntnada',
  'svetve',
  'tesnvt',
  'vntsnd',
  'vrdear',
  'dvrsen',
  'enarar',
].join('\n');

describe('RepetitionCodeSolver', () => {
  it('decodes the official example under MOST_COMMON_POLICY as "easter"', () => {
    const solver = new RepetitionCodeSolver(MOST_COMMON_POLICY);
    expect(solver.mode).toBe('most-common');
    const lines = solver.parse(EXAMPLE_INPUT);
    expect(solver.solve(lines)).toBe('easter');
  });

  it('decodes the official example under LEAST_COMMON_POLICY as "advent"', () => {
    const solver = new RepetitionCodeSolver(LEAST_COMMON_POLICY);
    expect(solver.mode).toBe('least-common');
    const lines = solver.parse(EXAMPLE_INPUT);
    expect(solver.solve(lines)).toBe('advent');
  });

  it('breaks ties alphabetically ascending regardless of input order', () => {
    const mostSolver = new RepetitionCodeSolver(MOST_COMMON_POLICY);
    expect(mostSolver.solve(['ba', 'ab'])).toBe('aa');
    expect(mostSolver.solve(['ab', 'ba'])).toBe('aa');

    const leastSolver = new RepetitionCodeSolver(LEAST_COMMON_POLICY);
    expect(leastSolver.solve(['cc', 'cc', 'ba', 'ab'])).toBe('aa');
    expect(leastSolver.solve(['cc', 'cc', 'ab', 'ba'])).toBe('aa');
  });

  it('rejects invalid line arrays passed directly to solve or trace', () => {
    const solver = new RepetitionCodeSolver(MOST_COMMON_POLICY);
    expect(() => solver.solve([])).toThrow(/empty/i);
    expect(() => solver.solve(['abc', 'ab'])).toThrow(/width/i);
    expect(() => solver.trace(['A'])).toThrow(/lowercase/i);
  });

  it('records frozen column trace frames with ranked frequencies', () => {
    const solver = new RepetitionCodeSolver(MOST_COMMON_POLICY);
    const lines = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(lines);

    expect(frames).toHaveLength(6);
    expect(Object.isFrozen(frames)).toBe(true);
    expect(Object.isFrozen(frames[0])).toBe(true);
    expect(Object.isFrozen(frames[0]!.rankedEntries)).toBe(true);
    expect(Object.isFrozen(frames[0]!.rankedEntries[0])).toBe(true);

    expect(frames[0]).toMatchObject({
      step: 1,
      totalColumns: 6,
      columnIndex: 0,
      selectedChar: 'e',
      selectedCount: 3,
      totalSamples: 16,
      decodedSoFar: 'e',
    });
    expect(frames[0]!.rankedEntries[0]).toEqual({ char: 'e', count: 3 });
    expect(frames[5]).toMatchObject({
      step: 6,
      totalColumns: 6,
      columnIndex: 5,
      selectedChar: 'r',
      decodedSoFar: 'easter',
    });
  });

  it('records least-common trace frames with lowest frequency ranked first', () => {
    const solver = new RepetitionCodeSolver(LEAST_COMMON_POLICY);
    const lines = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(lines);

    expect(frames).toHaveLength(6);
    expect(frames[0]!.selectedChar).toBe('a');
    expect(frames[0]!.selectedCount).toBe(1);
    expect(frames[5]!.decodedSoFar).toBe('advent');
  });

  it('samples trace frames when maxSteps is smaller than totalColumns and validates maxSteps', () => {
    const solver = new RepetitionCodeSolver(MOST_COMMON_POLICY);
    const lines = solver.parse(EXAMPLE_INPUT);

    const sampled = solver.trace(lines, { maxSteps: 3 });
    expect(sampled.map((f) => f.columnIndex)).toEqual([0, 3, 5]);
    expect(sampled[2]!.decodedSoFar).toBe('easter');

    const single = solver.trace(lines, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.columnIndex).toBe(5);
    expect(single[0]!.decodedSoFar).toBe('easter');

    expect(() => solver.trace(lines, { maxSteps: 0 })).toThrow(RangeError);
  });
});
