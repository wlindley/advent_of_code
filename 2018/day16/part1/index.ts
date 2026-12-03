import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = ['Before: [3, 2, 1, 1]', '9 2 1 2', 'After:  [3, 2, 2, 1]'].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 16,
    part: 1,
    title: 'Chronal Classification',
    puzzleUrl: 'https://adventofcode.com/2018/day/16',
    summary:
      'Test observed Before/Instruction/After register samples against all 16 wrist-device opcodes and count how many behave like 3 or more opcodes.',
    algorithmSummary:
      'Pure operand-mode-validated opcode execution across all 16 mnemonics per sample with 16-bit compatibility bitmasks and popcount filtering.',
    complexity: 'O(S * 16) across S observation samples',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '1',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
