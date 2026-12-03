import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 10,
    part: 2,
    title: 'Knot Hash',
    puzzleUrl: 'https://adventofcode.com/2017/day/10#part2',
    summary:
      'Convert the trimmed input string into ASCII byte lengths with suffix [17, 31, 73, 47, 23], run 64 twist rounds, XOR 16-byte blocks, and emit the 32-char hex digest.',
    algorithmSummary:
      'Delegates directly to reusable 2017/shared/knotHash (64 rounds over a 256-mark ring followed by 16x16 XOR reduction and lowercase hex encoding).',
    complexity: 'O(64 * N * L) time, O(256) space',
  },
  exampleInput: 'AoC 2017',
  exampleAnswer: '33efeb34ea91902bb2f59c9920caa6cd',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
