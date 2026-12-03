import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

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
    part: 1,
    title: 'Settlers of The North Pole',
    puzzleUrl: 'https://adventofcode.com/2018/day/18',
    summary:
      'Simulate simultaneous 8-neighbor transitions across open ground, wooded acres, and lumberyards for 10 minutes and multiply the final tree and lumberyard counts.',
    algorithmSummary:
      'Flat Uint8Array automaton using a 1-cell open-ground-padded scratch buffer for branchless 8-neighbor counting and map-based cycle detection.',
    complexity: 'O(min(T, M) * W * H) time and O(W * H) per distinct state stored until cycle lock',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '1147',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
