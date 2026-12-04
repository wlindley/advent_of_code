import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 9,
    part: 1,
    title: 'All in a Single Night',
    puzzleUrl: 'https://adventofcode.com/2015/day/9',
    summary:
      'Find the shortest open Hamiltonian path visiting every city in a complete weighted undirected graph exactly once.',
    algorithmSummary:
      'Parse city distances into an immutable complete graph and solve the exact shortest open route with Held-Karp bitmask DP.',
    complexity: 'O(N^2 * 2^N) time, O(N * 2^N) space, O(min(N, 500)) trace frames',
  },
  exampleInput: [
    'London to Dublin = 464',
    'London to Belfast = 518',
    'Dublin to Belfast = 141',
  ].join('\n'),
  exampleAnswer: '605',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
