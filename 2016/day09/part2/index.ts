import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 9,
    part: 2,
    title: 'Explosives in Cyberspace',
    puzzleUrl: 'https://adventofcode.com/2016/day/9',
    summary:
      'Compute the exact decompressed length under version-two rules where markers nested inside repeated payloads are recursively decompressed.',
    algorithmSummary:
      'Strips whitespace via parseCompressedStream and recursively measures nested marker spans in DecompressionSolver(V2_RECURSIVE_POLICY) using exact bigint arithmetic without expanding output.',
    complexity: 'O(N * D) time for N characters and nesting depth D; O(D) recursion stack space',
  },
  exampleInput: '(25x3)(3x3)ABC(2x3)XY(5x2)PQRSTX(18x9)(3x2)TWO(5x7)SEVEN',
  exampleAnswer: '445',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
