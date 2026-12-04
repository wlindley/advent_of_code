import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 23,
    part: 1,
    title: 'Safe Cracking',
    puzzleUrl: 'https://adventofcode.com/2016/day/23',
    summary:
      'Execute a self-modifying Assembunny keypad program with register a initialized to 7 eggs and read the resulting safe value in register a.',
    algorithmSummary:
      'Parses Assembunny instructions via parseAssembunnyProgram and runs SafeCrackingSolver(7) on the shared VM with tgl instruction mutation and sound add-loop/mul-acc peephole folding.',
    complexity: 'O(S) VM steps with peephole-accelerated inner loops (typically < 300 steps)',
  },
  exampleInput: [
    'cpy 2 a',
    'tgl a',
    'tgl a',
    'tgl a',
    'cpy 1 a',
    'dec a',
    'dec a',
  ].join('\n'),
  exampleAnswer: '3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
