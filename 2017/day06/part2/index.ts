import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 6,
    part: 2,
    title: 'Memory Reallocation',
    puzzleUrl: 'https://adventofcode.com/2017/day/6#part2',
    summary:
      'Measure the period of the infinite memory-reallocation cycle once a previously observed bank configuration reappears.',
    algorithmSummary:
      'Record the first-seen cycle index of each serialized bank vector in a Map and return cyclesToRepeat - firstSeenCycle upon the first collision.',
    complexity: 'O(C * N) time for C cycles across N banks and O(C * N) state history space',
  },
  exampleInput: '0 2 7 0',
  exampleAnswer: '4',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
