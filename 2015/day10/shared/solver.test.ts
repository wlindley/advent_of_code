import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { LookAndSaySolver } from './solver';

describe('LookAndSaySolver', () => {
  it('solves 5 rounds of "1" to length 6 ("312211") and 40 rounds of "1" to "82350"', () => {
    const five = new LookAndSaySolver(5);
    expect(executeSolver(five, '1').answer).toBe('6');

    const forty = new LookAndSaySolver(40);
    expect(executeSolver(forty, ' 1\n').answer).toBe('82350');
  });

  it('supports rounds = 0 in solve and trace', () => {
    const zero = new LookAndSaySolver(0);
    expect(zero.solve('1234')).toBe('4');
    const trace = zero.trace('1234');
    expect(trace).toHaveLength(1);
    expect(trace[0]?.round).toBe(0);
    expect(trace[0]?.length).toBe(4);
  });

  it('produces bounded sampled trace steps via trace() with default and custom maxSteps', () => {
    const forty = new LookAndSaySolver(40);
    const fullTrace = forty.trace('1');
    expect(fullTrace).toHaveLength(41);
    expect(fullTrace[0]?.round).toBe(0);
    expect(fullTrace[40]?.round).toBe(40);
    expect(fullTrace[40]?.length).toBe(82350);

    const sampled = forty.trace('1', { maxSteps: 5 });
    expect(sampled).toHaveLength(5);
    expect(sampled.map((s) => s.stepIndex)).toEqual([0, 1, 2, 3, 4]);
    expect(sampled.map((s) => s.round)).toEqual([0, 10, 20, 30, 40]);
    expect(sampled[4]?.length).toBe(82350);
  });

  it('validates rounds and maxSteps', () => {
    expect(() => new LookAndSaySolver(-1)).toThrow(/non-negative integer/i);
    expect(() => new LookAndSaySolver(2.5)).toThrow(/non-negative integer/i);

    const solver = new LookAndSaySolver(5);
    expect(() => solver.trace('1', { maxSteps: 0 })).toThrow(/positive integer/i);
    expect(() => solver.solve('abc')).toThrow(/digit/i);
  });
});
