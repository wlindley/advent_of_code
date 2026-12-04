import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const SAMPLE_SUES = [
  'Sue 1: children: 2, cats: 7, goldfish: 5',
  'Sue 2: cars: 2, perfumes: 2, trees: 3',
  'Sue 3: children: 3, cats: 7, goldfish: 5',
  'Sue 4: children: 3, cats: 9, goldfish: 2',
  'Sue 5: samoyeds: 1, akitas: 0, vizslas: 0',
].join('\n');

describe('2015 Day 16 Part 2 solver', () => {
  it('identifies the unique Aunt Sue matching retroencabulator range inequalities', () => {
    const result = executeSolver(solver, SAMPLE_SUES);
    expect(result.answer).toBe('4');
    const trace = solver.trace(SAMPLE_SUES, { maxSteps: 10 });
    expect(trace[trace.length - 1]!.matchedSueId).toBe(4);
  });

  it('rejects inputs with no matching Aunt Sue', () => {
    expect(() => solver.solve('Sue 1: cats: 7, trees: 3')).toThrow(/no aunt sue/i);
  });
});
