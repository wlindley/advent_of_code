import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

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
    part: 1,
    title: 'Scrambled Letters and Hash',
    puzzleUrl: 'https://adventofcode.com/2016/day/21',
    summary:
      'Apply a sequence of positional swaps, letter swaps, cyclic rotations, slice reversals, and character moves to scramble the starting password "abcdefgh".',
    algorithmSummary:
      'Parses each instruction into a polymorphic ScrambleOperation with exact apply() and invert() methods, using shared euclideanMod for cyclic rotations and executing sequentially on an 8-character array.',
    complexity: 'O(K * L) time and O(L) space for K instructions and password length L',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: 'fbdecgha',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
