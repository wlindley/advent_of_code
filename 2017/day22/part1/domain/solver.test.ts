import { describe, expect, it } from 'vitest';
import { MAX_TRACE_VIEWPORT, PART1_BURSTS } from '../../shared';
import { solver } from './index';

const OFFICIAL_EXAMPLE = '..#\n#..\n...';

describe('2017 Day 22 Part 1 solver', () => {
  it('solves 10,000 classic virus bursts on the official example', () => {
    const parsed = solver.parse(OFFICIAL_EXAMPLE);
    expect(solver.mode).toBe('classic');
    expect(solver.solve(parsed)).toBe(5587);
  });

  it('produces bounded trace frames ending at 10,000 bursts', () => {
    const parsed = solver.parse(OFFICIAL_EXAMPLE);
    const frames = solver.trace(parsed);
    expect(frames).toHaveLength(48);
    expect(frames[0]!.burst).toBe(0);
    expect(frames[0]!.infectionsSoFar).toBe(0);
    const last = frames[frames.length - 1]!;
    expect(last.burst).toBe(PART1_BURSTS);
    expect(last.infectionsSoFar).toBe(5587);
    expect(last.viewSide).toBeLessThanOrEqual(MAX_TRACE_VIEWPORT);
  });
});
