import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'Before: [5, 3, 10, 0]', '11 0 1 3', 'After:  [5, 3, 10, 8]',
  'Before: [5, 0, 0, 0]', '12 0 100 3', 'After:  [5, 0, 0, 105]',
  'Before: [5, 3, 10, 0]', '13 0 1 3', 'After:  [5, 3, 10, 15]',
  'Before: [5, 0, 0, 0]', '14 0 100 3', 'After:  [5, 0, 0, 500]',
  'Before: [6, 3, 10, 0]', '15 0 1 3', 'After:  [6, 3, 10, 2]',
  'Before: [15, 0, 0, 0]', '0 0 6 3', 'After:  [15, 0, 0, 6]',
  'Before: [6, 3, 10, 0]', '1 0 1 3', 'After:  [6, 3, 10, 7]',
  'Before: [5, 0, 0, 0]', '2 0 10 3', 'After:  [5, 0, 0, 15]',
  'Before: [77, 0, 0, 0]', '3 0 99 3', 'After:  [77, 0, 0, 77]',
  'Before: [0, 0, 0, 0]', '4 99 99 3', 'After:  [0, 0, 0, 99]',
  'Before: [10, 2, 0, 0]', '5 5 1 3', 'After:  [10, 2, 0, 1]',
  'Before: [10, 2, 0, 0]', '6 0 5 3', 'After:  [10, 2, 0, 1]',
  'Before: [10, 2, 0, 0]', '7 0 1 3', 'After:  [10, 2, 0, 1]',
  'Before: [10, 5, 0, 0]', '8 5 1 3', 'After:  [10, 5, 0, 1]',
  'Before: [10, 5, 0, 0]', '9 0 10 3', 'After:  [10, 5, 0, 1]',
  'Before: [10, 10, 0, 0]', '10 0 1 3', 'After:  [10, 10, 0, 1]',
  '',
  '',
  '',
  '4 10 0 1',
  '4 5 0 2',
  '11 1 2 0',
  '12 0 7 0',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 16,
    part: 2,
    title: 'Chronal Classification',
    puzzleUrl: 'https://adventofcode.com/2018/day/16#part2',
    summary:
      'Deduce the unique mapping from numeric opcodes 0..15 to the 16 wrist-device mnemonics, execute the test program from [0, 0, 0, 0], and return register 0.',
    algorithmSummary:
      'Reuses ChronalClassificationSolver with RUN_PROGRAM_POLICY: intersects 16-bit candidate masks across all samples, peels singleton opcodes via popcount32, and executes the decoded program on 2018/shared/wristDevice.',
    complexity: 'O(S * 16 + 16^2 + P) across S samples and P program instructions',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '22',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
