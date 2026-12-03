import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE = [
  'The first floor contains a hydrogen generator and a hydrogen-compatible microchip.',
  'The second floor contains a lithium generator.',
  'The third floor contains a lithium-compatible microchip.',
  'The fourth floor contains nothing relevant.',
].join('\n');

describe('2016 Day 11 Part 2 solver', () => {
  it('uses expanded-floor1 policy, solves 4-pair expanded layout -> 33, and emits trace frames', () => {
    expect(solver.policyId).toBe('expanded-floor1');
    expect(executeSolver(solver, EXAMPLE).answer).toBe(33);
    const spec = solver.parse(EXAMPLE);
    const frames = solver.trace(spec, { maxSteps: 5 });
    expect(frames).toHaveLength(5);
    expect(frames[0]!.totalItems).toBe(8);
    expect(frames[4]!.floor4ItemCount).toBe(8);
  });
});
