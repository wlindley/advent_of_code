import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = '^ESSWWN(E|NNENN(EESS(WNSE|)SSS|WWWSSSSE(SW|NNNE)))$';

describe('2018 Day 20 Part 1 solver', () => {
  it('computes furthest room shortest-path door count for official example', () => {
    expect(solver.mode).toBe('furthest-room');
    expect(solver.policyLabel).toBe('Furthest Room (Max Doors)');
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe(23);

    const map = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(map, { maxSteps: 6 });
    expect(frames).toHaveLength(6);
    expect(frames[5]!.waveDist).toBe(23);
    expect(frames[5]!.maxDistance).toBe(23);
  });

  it('rejects malformed route regex inputs', () => {
    expect(() => solver.parse('')).toThrow(SyntaxError);
  });
});
