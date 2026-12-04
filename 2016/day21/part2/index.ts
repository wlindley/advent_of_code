import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'swap position 4 with position 0',
  'swap letter d with letter b',
  'reverse positions 0 through 4',
  'rotate left 1 step',
  'move position 1 to position 4',
  'move position 3 to position 0',
  'rotate based on position of letter b',
  'rotate based on position of letter d',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 21,
    part: 2,
    title: 'Scrambled Letters and Hash',
    puzzleUrl: 'https://adventofcode.com/2016/day/21#part2',
    summary:
      'Invert the scrambling operation sequence in reverse order to recover the original unscrambled password from "fbgdceah".',
    algorithmSummary:
      'Zero-churn reuse of ScramblerSolver("fbgdceah", "reverse"), calling each polymorphic ScrambleOperation.invert() (including unique preimage resolution for letter-position rotations).',
    complexity: 'O(K * L) time and O(L) space for K instructions and password length L',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: 'efghdabc',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
