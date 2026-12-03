import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = ['snd 1', 'snd 2', 'snd p', 'rcv a', 'rcv b', 'rcv c', 'rcv d'].join('\n');

describe('2017 Day 18 Part 2 solver', () => {
  it('counts 3 sends by Program 1 before dual deadlock on the official example', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('dual');
    expect(solver.solve(parsed)).toBe(3n);
  });

  it('produces bounded trace frames ending with both VMs waiting and Program 1 sendCount 3', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 6 });
    expect(frames).toHaveLength(6);
    const last = frames[frames.length - 1]!;
    expect(last.vms[1]!.sendCount).toBe(3);
    expect(last.vms[0]!.status).toBe('waiting');
    expect(last.vms[1]!.status).toBe('waiting');
  });
});
