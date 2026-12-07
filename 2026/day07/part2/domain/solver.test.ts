import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver, X_LOCATION_POLICY } from './index';

const EXAMPLE_INPUT = [
  'P is at 10,10',
  'Q is at 24,22',
  'R is at 20,14',
  'P is between A and X',
  'Q is between B and X',
  'R is between A and B',
  'C is +3,-5 from X',
  'G is +0,-0 from H',
].join('\n');

describe('2026 day07 part2 solver', () => {
  it('solves the coupled linear system example for X to 14,18', () => {
    const execution = executeSolver(solver, EXAMPLE_INPUT);
    expect(execution.answer).toBe('14,18');
    expect(execution.elapsedMs).toBeLessThan(2000);
  });

  it('builds plot and traces resolution with X as the final highlighted target', () => {
    const manual = solver.parse(EXAMPLE_INPUT);
    const plot = X_LOCATION_POLICY.buildPlot(manual);
    expect(plot.targetNames).toEqual(['X']);
    expect(plot.answer).toBe('14,18');
    expect(plot.nodes.length).toBe(7);

    const full = solver.trace!(manual);
    expect(full).toHaveLength(7);
    expect(full[0]?.answerSoFar).toBe('...');
    expect(full.at(-1)?.activeName).toBe('X');
    expect(full.at(-1)?.answerSoFar).toBe('14,18');

    const sampled = solver.trace!(manual, { maxSteps: 3 });
    expect(sampled).toHaveLength(3);
    expect(sampled.at(-1)?.answerSoFar).toBe('14,18');
  });

  it('handles edge-free single-point manuals and partial/fractional plots cleanly', () => {
    const single = solver.parse('X is at -5,9');
    expect(solver.solve(single)).toBe('-5,9');
    expect(solver.trace!(single, { maxSteps: 1 })[0]?.answerSoFar).toBe('-5,9');

    const anchorOnly = solver.parse('A is at 2,4\nA is +1,+1 from X');
    expect(solver.solve(anchorOnly)).toBe('1,3');
    expect(X_LOCATION_POLICY.buildPlot(anchorOnly).nodes.at(-1)?.depth).toBe(1);

    const mixedPlot = X_LOCATION_POLICY.buildPlot(solver.parse([
      'X is at 0,0',
      'ONE is at 1,0',
      'TWO is at 1,0',
      'FRAC is between X and ONE',
      'TWO is between FRAC and FRACB',
      'FREEB is between X and FREEA',
    ].join('\n')));
    expect(mixedPlot.answer).toBe('0,0');
    expect(mixedPlot.edges.length).toBe(0);
  });
});
