import { describe, expect, it } from 'vitest';
import { solver } from './index';

describe('2016 Day 5 Part 1 solver', () => {
  it('uses sequential mode, parses Door IDs, and records 9 trace frames for "abc"', () => {
    expect(solver.mode).toBe('sequential');
    const doorId = solver.parse('  abc  ');
    const frames = solver.trace(doorId);
    expect(frames).toHaveLength(9);
    expect(frames[0]!.status).toBe('init');
    expect(frames[0]!.totalHits).toBe(8);
    expect(frames[1]!.index).toBe(3_231_929);
    expect(frames[8]!.slots.join('')).toBe('18f47a30');
    expect(frames[8]!.filledCount).toBe(8);
  }, 60_000);
});
