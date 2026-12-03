import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE = [
  'pbga (66)',
  'xhth (57)',
  'ebii (61)',
  'havc (66)',
  'ktlj (57)',
  'fwft (72) -> ktlj, cntj, xhth',
  'qoyq (66)',
  'padx (45) -> pbga, havc, qoyq',
  'tknk (41) -> ugml, padx, fwft',
  'jptl (61)',
  'ugml (68) -> gyxo, ebii, jptl',
  'gyxo (61)',
  'cntj (57)',
].join('\n');

describe('2017 Day 7 Part 2 solver', () => {
  it('solves the official Part 2 example via executeSolver', () => {
    expect(solver.mode).toBe('balanced-weight');
    expect(executeSolver(solver, EXAMPLE).answer).toBe('60');
  });

  it('produces bounded top-down balance trace frames', () => {
    const parsed = solver.parse(EXAMPLE);
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames.length).toBeGreaterThan(0);
    const last = frames[frames.length - 1]!;
    expect(last.focusName).toBe('ugml');
    expect(last.answerPreview).toBe('60');
  });
});
