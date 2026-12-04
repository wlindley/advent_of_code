import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 17,
    part: 2,
    title: 'Two Steps Forward',
    puzzleUrl: 'https://adventofcode.com/2016/day/17',
    summary:
      'Explore all valid MD5-gated routes in the 4x4 grid ending at the vault (3, 3) and find the length of the longest path.',
    algorithmSummary:
      'Exhaustive DFS over (x, y, path) states terminating upon reaching (3, 3), using md5Hex(passcode + path) via VaultNavigatorSolver(LONGEST_PATH_LENGTH_POLICY).',
    complexity: 'O(S) time over all reachable non-vault MD5 path states S',
  },
  exampleInput: 'ihgpwlah',
  exampleAnswer: '370',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
