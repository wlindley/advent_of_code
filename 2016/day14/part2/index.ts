import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 14,
    part: 2,
    title: 'One-Time Pad',
    puzzleUrl: 'https://adventofcode.com/2016/day/14',
    summary:
      'Find the index producing the 64th valid one-time pad key when each hash undergoes 2016 additional MD5 key-stretching rounds.',
    algorithmSummary:
      'Applies zero-allocation 2017-round MD5 stretching via shared/core md5AsciiSingleBlock + md5WordsToAsciiHex into a 1001-slot ring buffer via OneTimePadSolver(STRETCHED_PAD_POLICY, 64).',
    complexity: 'O(N * 2017) MD5 compressions over search limit N with O(1) window updates',
  },
  exampleInput: 'abc',
  exampleAnswer: '22551',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
