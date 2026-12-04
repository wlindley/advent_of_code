import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 18,
    part: 1,
    title: 'Like a GIF For Your Yard',
    puzzleUrl: 'https://adventofcode.com/2015/day/18',
    summary:
      'Simulate 100 steps of Conway-style B3/S23 light rules on a 2D yard grid and count how many lights remain lit.',
    algorithmSummary:
      '1-cell zero-padded Uint8Array ping-pong simulation with branch-free 8-neighbor summation and uniformly sampled trace frames.',
    complexity: 'O(G * W * H) time, O(W * H) space, O(min(G + 1, 101) * W * H) trace',
  },
  exampleInput: [
    '.#.#.#',
    '...##.',
    '#....#',
    '..#...',
    '#.#..#',
    '####..',
  ].join('\n'),
  exampleAnswer: '4',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
