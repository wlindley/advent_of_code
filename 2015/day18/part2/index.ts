import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 18,
    part: 2,
    title: 'Like a GIF For Your Yard',
    puzzleUrl: 'https://adventofcode.com/2015/day/18#part2',
    summary:
      'Simulate 100 steps of Conway B3/S23 yard-light rules with all four corner lights permanently stuck ON.',
    algorithmSummary:
      'Reuse the zero-padded Uint8Array ping-pong simulator bound to STUCK_CORNERS_POLICY forcing all four corners ON before step 0 and after each generation.',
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
  exampleAnswer: '7',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
