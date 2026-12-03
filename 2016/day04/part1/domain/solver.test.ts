import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'aaaaa-bbb-z-y-x-123[abxyz]',
  'a-b-c-d-e-f-g-h-987[abcde]',
  'not-a-real-room-404[oarel]',
  'totally-real-room-200[decoy]',
].join('\n');

describe('2016 Day 4 Part 1 solver', () => {
  it('sums real room sector IDs across the 4 official example lines -> 1514', () => {
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe(1514);
  });

  it('uses checksums mode and emits bounded trace frames', () => {
    expect(solver.mode).toBe('checksums');
    const rooms = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(rooms, { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[0]!.isReal).toBe(true);
    expect(frames[2]!.isReal).toBe(false);
    expect(frames[2]!.sectorSumSoFar).toBe(1514);
  });
});
