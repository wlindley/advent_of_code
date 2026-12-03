import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'Begin in state A.',
  'Perform a diagnostic checksum after 6 steps.',
  '',
  'In state A:',
  '  If the current value is 0:',
  '    - Write the value 1.',
  '    - Move one slot to the right.',
  '    - Continue with state B.',
  '  If the current value is 1:',
  '    - Write the value 0.',
  '    - Move one slot to the left.',
  '    - Continue with state B.',
  '',
  'In state B:',
  '  If the current value is 0:',
  '    - Write the value 1.',
  '    - Move one slot to the left.',
  '    - Continue with state A.',
  '  If the current value is 1:',
  '    - Write the value 1.',
  '    - Move one slot to the right.',
  '    - Continue with state A.',
].join('\n');

describe('2017 Day 25 Part 1 solver', () => {
  it('solves the official 6-step example to checksum 3', () => {
    const bp = solver.parse(EXAMPLE_INPUT);
    expect(solver.solve(bp)).toBe(3);
  });

  it('produces bounded trace frames ending at checksum 3', () => {
    const bp = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(bp, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[0]!.step).toBe(0);
    expect(frames[0]!.executedSteps).toBe(0);
    expect(frames[3]!.executedSteps).toBe(6);
    expect(frames[3]!.onesCount).toBe(3);
  });
});
