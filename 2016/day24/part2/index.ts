import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 24,
    part: 2,
    title: 'Air Duct Spelunking',
    puzzleUrl: 'https://adventofcode.com/2016/day/24#part2',
    summary:
      'Find the fewest orthogonal steps starting at digit 0 to visit every marked point of interest in the HVAC duct grid and return to digit 0.',
    algorithmSummary:
      'Zero-churn reuse of DuctSpelunkingSolver with RETURN_TO_ORIGIN_POLICY: pairwise 4-neighbor BFS distances plus closed-cycle bitmask Held-Karp DP.',
    complexity: 'O(K · R · C + K^2 · 2^K) time and O(R · C + K · 2^K) space for K POIs on an R × C grid',
  },
  exampleInput: [
    '###########',
    '#0.1.....2#',
    '#.#######.#',
    '#4.......3#',
    '###########',
  ].join('\n'),
  exampleAnswer: '20',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
