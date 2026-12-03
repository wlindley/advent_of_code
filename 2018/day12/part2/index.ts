import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'initial state: #..#.#..##......###...###',
  '',
  '...## => #',
  '..#.. => #',
  '.#... => #',
  '.#.#. => #',
  '.#.## => #',
  '.##.. => #',
  '.#### => #',
  '#.#.# => #',
  '#.### => #',
  '##.#. => #',
  '##.## => #',
  '###.. => #',
  '###.# => #',
  '####. => #',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 12,
    part: 2,
    title: 'Subterranean Sustainability',
    puzzleUrl: 'https://adventofcode.com/2018/day/12#part2',
    summary:
      'Simulate 50 billion generations of potted plants using canonical pattern cycle detection and sum all plant-bearing pot indices.',
    algorithmSummary:
      'Reuses SubterraneanSolver with FIFTY_BILLION_GENERATIONS_POLICY to detect exact canonical pattern translation cycles and extrapolate in O(1) via bigint arithmetic.',
    complexity: 'O(C * W) until cycle lock C with O(1) bigint extrapolation to 50B generations',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '999999999374',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
