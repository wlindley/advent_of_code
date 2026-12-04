import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 17,
    part: 1,
    title: 'Two Steps Forward',
    puzzleUrl: 'https://adventofcode.com/2016/day/17',
    summary:
      'Navigate a 4x4 grid from (0, 0) to the vault at (3, 3) where MD5(passcode + path) determines which directional doors (U, D, L, R) are open.',
    algorithmSummary:
      'Breadth-first search over (x, y, path) states using md5Hex(passcode + path) to test the first four hex characters against b..f within grid bounds.',
    complexity: 'O(B) time and space over BFS states explored up to the shortest vault depth',
  },
  exampleInput: 'kglvqrro',
  exampleAnswer: 'DDUDRLRRUDRD',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
