import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 9,
    part: 1,
    title: 'Explosives in Cyberspace',
    puzzleUrl: 'https://adventofcode.com/2016/day/9',
    summary:
      'Compute the exact decompressed byte length of a marker-compressed stream when marker payloads are treated as flat literal spans.',
    algorithmSummary:
      'Strips whitespace via parseCompressedStream and scans (AxB) markers linearly in DecompressionSolver(V1_FLAT_POLICY), accumulating exact bigint lengths without expanding the stream in memory.',
    complexity: 'O(N) single-pass scan over N non-whitespace characters; O(1) extra space for solving',
  },
  exampleInput: 'X(8x2)(3x3)ABCY',
  exampleAnswer: '18',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
