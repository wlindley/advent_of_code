import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 5,
    part: 1,
    title: 'A Maze of Twisty Trampolines, All Alike',
    puzzleUrl: 'https://adventofcode.com/2017/day/5',
    summary:
      'Count how many relative jumps are executed before leaving the instruction tape when every visited offset increments by one.',
    algorithmSummary:
      'Simulate jumps in-place on a flat Int32Array working copy, incrementing the prior cell by +1 after each jump until pc exits [0, N).',
    complexity: 'O(S) time for S executed jumps and O(N) tape space',
  },
  exampleInput: '0\n3\n0\n1\n-3',
  exampleAnswer: '5',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
