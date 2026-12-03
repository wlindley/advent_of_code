import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE = [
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

describe('2016 Day 6 Part 2 solver', () => {
  it('uses least-common mode, decodes official example -> advent, and emits trace frames', () => {
    expect(solver.mode).toBe('least-common');
    expect(executeSolver(solver, EXAMPLE).answer).toBe('advent');
    const lines = solver.parse(EXAMPLE);
    const frames = solver.trace(lines, { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[0]!.selectedChar).toBe('a');
    expect(frames[2]!.decodedSoFar).toBe('advent');
  });
});
