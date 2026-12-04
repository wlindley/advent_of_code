import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = ['1', '2', '3', '4', '5', '7', '8', '9', '10', '11'].join('\n');

describe('2015 Day 24 Part 2 domain solver', () => {
  it('solves and traces the official four-group balance example', () => {
    const execution = executeSolver(solver, EXAMPLE_INPUT);
    expect(execution.answer).toBe('44');

    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed);
    expect(frames[0]!.kind).toBe('start');
    const last = frames[frames.length - 1]!;
    expect(last.kind).toBe('complete');
    expect(last.bestQe).toBe(44n);
    expect(last.witnessGroups).toHaveLength(4);
  });
});
