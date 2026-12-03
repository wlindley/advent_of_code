import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 16,
    part: 1,
    title: 'Permutation Promenade',
    puzzleUrl: 'https://adventofcode.com/2017/day/16',
    summary:
      'Execute a sequence of spin, exchange, and partner dance moves on 16 programs (a through p) and report their final lineup.',
    algorithmSummary:
      'Compile position moves (spin/exchange) with a cyclic spin offset and partner moves (letter swaps) into commuting 16-element Uint8Array permutations, then evaluate `namePerm[posPerm[i]]`.',
    complexity: 'O(M + N) time for M moves and N=16 dancers, O(N) space',
  },
  exampleInput: 's1,x3/4,pe/b',
  exampleAnswer: 'paedcbfghijklmno',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
