import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 14,
    part: 1,
    title: 'Disk Defragmentation',
    puzzleUrl: 'https://adventofcode.com/2017/day/14',
    summary:
      'Generate a 128x128 binary disk grid from 128 Knot Hashes (`key-0` through `key-127`) and count the total number of used (`1`) squares.',
    algorithmSummary:
      'Hash each row key using `knotHashBytes`, unpack each 16-byte digest high-bit-first into a 128-bit row, and sum set bits via `popcount32`.',
    complexity: 'O(R * K) Knot Hash work for R=128 rows (constant-size grid), O(R^2) grid space',
  },
  exampleInput: 'flqrgnkx',
  exampleAnswer: '8108',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
