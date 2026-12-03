import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = ['0/2', '2/2', '2/3', '3/4', '3/5', '0/1', '10/1', '9/10'].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 24,
    part: 1,
    title: 'Electromagnetic Moat',
    puzzleUrl: 'https://adventofcode.com/2017/day/24',
    summary:
      'Chain magnetic port components starting at port 0 without reuse to maximize the total bridge strength.',
    algorithmSummary:
      'Run backtracking DFS from port 0 with self-loop dominance under STRONGEST_BRIDGE_POLICY while pre-building LONGEST_STRONGEST_POLICY in shared/.',
    complexity: 'O(N!) worst-case backtracking pruned by port connectivity, O(N) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '31',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
