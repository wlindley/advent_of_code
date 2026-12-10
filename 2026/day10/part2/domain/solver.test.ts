import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_3 = [
  '###################', '#@#...#@....#@....#', '#.#.#.#.###.#.#####', '#...#.#.#.#.#.#...#', '#.#####.#.#.#.#.#.#', '#....S#...#S#...#S#', '###################',
  '',
  '#########################', '#@..#.#@....#@..#.#@....#', '#.###.#.#####.#.#.#####.#', '#.....#.#...#.#.#.#.#...#', '#####.#.#.###.###.#.#.###', '#....S#....S#....S#....S#', '#########################',
  '',
  '#########################', '#@..#...#@....#.#@......#', '#.#.#.#.#.#####.#.#.#####', '#.#...#.#.#.....#.#.....#', '#.#######.#.###.#.#####.#', '#...#...#.#...#.#.#...#.#', '#.#.#.###.###.#.#.###.#.#', '#.#....S#.....#S#...#..S#', '#########################',
].join('\n');

describe('2026 day10 part2 solver', () => {
  it('solves the 3-region official example to 11424n in broadcast mode', () => {
    const execution = executeSolver(solver, EXAMPLE_3);
    expect(execution.answer).toBe(11424n);
    expect(execution.elapsedMs).toBeLessThan(2000);
  });

  it('traces broadcast frames ending at product 11424n', () => {
    const expanse = solver.parse(EXAMPLE_3);
    const steps = solver.trace!(expanse, { maxSteps: 8 });
    expect(steps).toHaveLength(8);
    expect(steps.at(-1)?.productSoFar).toBe(11424n);
  });

  it('rejects empty inputs cleanly', () => {
    expect(() => solver.parse('  ')).toThrow(/empty/i);
  });
});
