import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = ['0/2', '2/2', '2/3', '3/4', '3/5', '0/1', '10/1', '9/10'].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 24,
    part: 2,
    title: 'Electromagnetic Moat',
    puzzleUrl: 'https://adventofcode.com/2017/day/24#part2',
    summary:
      'Build the longest possible bridge of magnetic components starting at port 0 and report the strength of the strongest longest bridge.',
    algorithmSummary:
      'Run backtracking DFS from port 0 with self-loop dominance in 2017/day24/shared/ under LONGEST_STRONGEST_POLICY, maximizing (length, strength) lexicographically.',
    complexity: 'O(N!) worst-case backtracking pruned by port connectivity, O(N) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '19',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
