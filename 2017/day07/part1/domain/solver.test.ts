import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_INPUT = [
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

describe('2017 Day 7 Part 1 solver', () => {
  it('identifies tknk as the bottom program for the official example', () => {
    expect(executeSolver(solver, EXAMPLE_INPUT).answer).toBe('tknk');
  });

  it('produces bounded trace frames ascending from deepest program to tknk', () => {
    const frames = solver.trace(solver.parse(EXAMPLE_INPUT), { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[2]!.focusName).toBe('tknk');
    expect(frames[2]!.answerPreview).toBe('tknk');
  });
});
