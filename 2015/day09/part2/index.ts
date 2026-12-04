import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 9,
    part: 2,
    title: 'All in a Single Night',
    puzzleUrl: 'https://adventofcode.com/2015/day/9#part2',
    summary:
      'Find the longest open Hamiltonian path visiting every city in a complete weighted undirected graph exactly once.',
    algorithmSummary:
      'Reuse the immutable DistanceGraph and Held-Karp bitmask DP parameterized by LONGEST_ROUTE_OBJECTIVE.',
    complexity: 'O(N^2 * 2^N) time, O(N * 2^N) space, O(min(N, 500)) trace frames',
  },
  exampleInput: [
    'London to Dublin = 464',
    'London to Belfast = 518',
    'Dublin to Belfast = 141',
  ].join('\n'),
  exampleAnswer: '982',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
