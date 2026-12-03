import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'set a 1',
  'add a 2',
  'mul a a',
  'mod a 5',
  'snd a',
  'set a 0',
  'rcv a',
  'jgz a -1',
  'set a 1',
  'jgz a -2',
].join('\n');

describe('2017 Day 18 Part 1 solver', () => {
  it('recovers frequency 4n on the official example', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('sound');
    expect(solver.solve(parsed)).toBe(4n);
  });

  it('produces bounded sound trace frames ending in recovered status', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 6 });
    expect(frames).toHaveLength(6);
    expect(frames[0]!.step).toBe(0);
    expect(frames[0]!.recoveredFrequency).toBeNull();
    expect(frames[5]!.recoveredFrequency).toBe(4n);
    expect(frames[5]!.vms[0]!.status).toBe('recovered');
  });
});
