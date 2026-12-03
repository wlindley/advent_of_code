import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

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
    part: 1,
    title: 'Subterranean Sustainability',
    puzzleUrl: 'https://adventofcode.com/2018/day/12',
    summary:
      'Simulate 20 generations of a 1D cellular automaton over numbered plant pots and sum all pot indices holding a plant.',
    algorithmSummary:
      '32-bit packed 5-pot spread mask with sliding window evolution, trimmed canonical PotGeneration tracking, and bigint origin arithmetic.',
    complexity: 'O(G * W) over G=20 generations and active pot span W',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '325',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
