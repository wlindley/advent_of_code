import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_1 = ` 0,0,0,0
 3,0,0,0
 0,3,0,0
 0,0,3,0
 0,0,0,3
 0,0,0,6
 9,0,0,0
12,0,0,0`;

const EXAMPLE_2 = `-1,2,2,0
0,0,2,-2
0,0,0,-2
-1,2,0,0
-2,-2,-2,2
3,0,2,-1
-1,3,2,2
-1,0,-1,0
0,2,1,-2
3,0,0,0`;

const EXAMPLE_3 = `1,-1,0,1
2,0,-1,0
3,2,-1,0
0,0,3,1
0,0,-1,-1
2,3,-2,0
-2,2,0,0
2,-2,0,-1
1,-1,0,-1
3,2,0,2`;

const EXAMPLE_4 = `1,-1,-1,-2
-2,-2,0,1
0,2,1,3
-2,3,-2,1
0,2,3,-2
-1,-1,1,-2
0,-2,-1,0
-2,2,3,-1
1,2,2,0
-1,-2,0,-2`;

describe('2018 Day 25 Part 1 solver', () => {
  it.each([
    [1, EXAMPLE_1, '2'],
    [2, EXAMPLE_2, '4'],
    [3, EXAMPLE_3, '3'],
    [4, EXAMPLE_4, '8'],
  ])('solves official AoC example %i -> %s', (_id, raw, expected) => {
    const parsed = solver.parse(raw);
    expect(solver.solve(parsed)).toBe(expected);
  });

  it('produces bounded trace frames with omitted, empty, and explicit options', () => {
    const parsed = solver.parse(EXAMPLE_1);
    const defaultFrames = solver.trace(parsed);
    const emptyOptFrames = solver.trace(parsed, {});
    const cappedFrames = solver.trace(parsed, { maxSteps: 3 });

    expect(defaultFrames.length).toBe(7);
    expect(emptyOptFrames.length).toBe(7);
    expect(defaultFrames[6]!.constellationCount).toBe(2);
    expect(cappedFrames.length).toBe(3);
    expect(cappedFrames[2]!.constellationCount).toBe(2);
  });
});
