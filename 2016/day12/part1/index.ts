import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 12,
    part: 1,
    title: "Leonardo's Monorail",
    puzzleUrl: 'https://adventofcode.com/2016/day/12',
    summary:
      'Execute an Assembunny program starting with all four registers at zero and read the final value in register a.',
    algorithmSummary:
      'Parses Assembunny instructions via parseAssembunnyProgram and runs MonorailSolver({ a: 0, b: 0, c: 0, d: 0 }) with sound add-loop and mul-acc peephole folding.',
    complexity: 'O(S) VM steps with peephole-accelerated inner loops (typically < 300 steps)',
  },
  exampleInput: [
    'cpy 41 a',
    'inc a',
    'inc a',
    'dec a',
    'jnz a 2',
    'dec a',
  ].join('\n'),
  exampleAnswer: '42',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
