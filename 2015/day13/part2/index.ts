import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 13,
    part: 2,
    title: 'Knights of the Dinner Table',
    puzzleUrl: 'https://adventofcode.com/2015/day/13#part2',
    summary:
      'Add yourself to the guest list with zero happiness change to/from every guest and find the optimal circular seating.',
    algorithmSummary:
      'Extend the immutable SeatingGraph with a neutral "Me" vertex (zero edges) and solve the maximum closed cycle via shared/core/tsp solveHeldKarp.',
    complexity: 'O(N^2 * 2^N) time, O(N * 2^N) space, O(min(N + 1, 500)) trace frames',
  },
  exampleInput: [
    'Alice would gain 54 happiness units by sitting next to Bob.',
    'Alice would lose 79 happiness units by sitting next to Carol.',
    'Alice would lose 2 happiness units by sitting next to David.',
    'Bob would gain 83 happiness units by sitting next to Alice.',
    'Bob would lose 7 happiness units by sitting next to Carol.',
    'Bob would lose 63 happiness units by sitting next to David.',
    'Carol would lose 62 happiness units by sitting next to Alice.',
    'Carol would gain 60 happiness units by sitting next to Bob.',
    'Carol would gain 55 happiness units by sitting next to David.',
    'David would gain 46 happiness units by sitting next to Alice.',
    'David would lose 7 happiness units by sitting next to Bob.',
    'David would gain 41 happiness units by sitting next to Carol.',
  ].join('\n'),
  exampleAnswer: '286',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
