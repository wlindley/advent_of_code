import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 16,
    part: 2,
    title: 'Permutation Promenade',
    puzzleUrl: 'https://adventofcode.com/2017/day/16#part2',
    summary:
      'Repeat the full sequence of spin, exchange, and partner dance moves one billion (1,000,000,000) times on 16 programs and report the resulting order.',
    algorithmSummary:
      'Compile one dance into commuting position (`posPerm`) and partner (`namePerm`) 16-element permutations, raise each to the 10^9 power via binary exponentiation, and compose `namePow[posPow[i]]`.',
    complexity: 'O(M + N log K) time for M moves, N=16 dancers, and K=10^9 dances, O(N) space',
  },
  exampleInput: 's1,x3/4,pe/b',
  exampleAnswer: 'ghidjklmnopabcef',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
