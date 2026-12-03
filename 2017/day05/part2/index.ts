import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 5,
    part: 2,
    title: 'A Maze of Twisty Trampolines, All Alike',
    puzzleUrl: 'https://adventofcode.com/2017/day/5#part2',
    summary:
      'Count how many relative jumps are executed before leaving the instruction tape when offsets >= 3 decrement by 1 and smaller offsets increment by 1.',
    algorithmSummary:
      'Execute a monomorphic in-place Int32Array loop updating tape[pc] += offset >= 3 ? -1 : 1 on each jump until pc exits [0, N).',
    complexity: 'O(S) time for S executed jumps (~25.6M jumps in ~83 ms) and O(N) tape space',
  },
  exampleInput: '0\n3\n0\n1\n-3',
  exampleAnswer: '10',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
