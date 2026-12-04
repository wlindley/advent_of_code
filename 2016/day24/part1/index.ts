import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 24,
    part: 1,
    title: 'Air Duct Spelunking',
    puzzleUrl: 'https://adventofcode.com/2016/day/24',
    summary:
      'Find the fewest orthogonal steps starting at digit 0 to visit every marked point of interest in the HVAC duct grid at least once.',
    algorithmSummary:
      'Runs 4-neighbor BFS from each digit using DIRS_4 to build an exact pairwise shortest-path matrix, then solves the open Traveling Salesperson tour via bitmask Held-Karp DP.',
    complexity: 'O(K · R · C + K^2 · 2^K) time and O(R · C + K · 2^K) space for K POIs on an R × C grid',
  },
  exampleInput: [
    '###########',
    '#0.1.....2#',
    '#.#######.#',
    '#4.......3#',
    '###########',
  ].join('\n'),
  exampleAnswer: '14',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
