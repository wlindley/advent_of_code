import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  '.#.#...|#.',
  '.....#|##|',
  '.|..|...#.',
  '..|#.....#',
  '#.#|||#|#|',
  '...#.||...',
  '.|....|...',
  '||...#|.#|',
  '|.||||..|.',
  '...#.|..|.',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 18,
    part: 2,
    title: 'Settlers of The North Pole',
    puzzleUrl: 'https://adventofcode.com/2018/day/18#part2',
    summary:
      'Evolve the lumber collection cellular automaton for 1,000,000,000 minutes via exact state cycle detection and compute the final resource value.',
    algorithmSummary:
      'Reuses LumberSolver with ONE_BILLION_MINUTES_POLICY, hashing full grid states to lock onto the exact repeating cycle and indexing the target minute modulo period.',
    complexity: 'O(C * W * H) until cycle lock C with O(1) modular lookup to 1B minutes',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '0',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
