import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 23,
    part: 2,
    title: 'Safe Cracking',
    puzzleUrl: 'https://adventofcode.com/2016/day/23#part2',
    summary:
      'Execute the self-modifying Assembunny keypad program with register a initialized to 12 eggs using peephole loop acceleration and read the resulting safe value in register a.',
    algorithmSummary:
      'Zero-churn reuse of SafeCrackingSolver(12) on the shared 2016/shared/assembunny VM, collapsing O(12!) nested increment loops via sound mul-acc and add-loop peephole folding.',
    complexity: 'O(S) VM steps with peephole-accelerated inner loops (~104 steps for 12!)',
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
  Visualizer: Part2Visualizer,
};
