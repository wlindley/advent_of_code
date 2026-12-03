import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 3,
    part: 2,
    title: 'Spiral Memory',
    puzzleUrl: 'https://adventofcode.com/2017/day/3#part2',
    summary:
      'Populate the memory spiral by writing the sum of all 8 adjacent written neighbors at each square, returning the first value strictly larger than the puzzle input.',
    algorithmSummary:
      'Walk spiral coordinates using exact O(1) spiralCoords, sum already-populated DIRS_8 neighbors from a sparse coordinate map, and stop at the first value exceeding the target.',
    complexity: 'O(log N) cells written (~65 cells for N = 312,051)',
  },
  exampleInput: '747',
  exampleAnswer: '806',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
