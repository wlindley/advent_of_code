import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 12,
    part: 2,
    title: "Leonardo's Monorail",
    puzzleUrl: 'https://adventofcode.com/2016/day/12',
    summary:
      'Execute the Assembunny monorail boot program with ignition register c initialized to 1 and read the final value in register a.',
    algorithmSummary:
      'Parses Assembunny instructions via 2016/shared/assembunny and runs MonorailSolver({ a: 0, b: 0, c: 1, d: 0 }) with sound add-loop and mul-acc peephole folding.',
    complexity: 'O(S) VM steps with peephole-accelerated inner loops (typically < 350 steps)',
  },
  exampleInput: ['cpy 41 a', 'jnz c 2', 'jnz 1 2', 'inc a', 'inc a'].join('\n'),
  exampleAnswer: '43',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
