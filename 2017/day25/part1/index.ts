import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'Begin in state A.',
  'Perform a diagnostic checksum after 6 steps.',
  '',
  'In state A:',
  '  If the current value is 0:',
  '    - Write the value 1.',
  '    - Move one slot to the right.',
  '    - Continue with state B.',
  '  If the current value is 1:',
  '    - Write the value 0.',
  '    - Move one slot to the left.',
  '    - Continue with state B.',
  '',
  'In state B:',
  '  If the current value is 0:',
  '    - Write the value 1.',
  '    - Move one slot to the left.',
  '    - Continue with state A.',
  '  If the current value is 1:',
  '    - Write the value 1.',
  '    - Move one slot to the right.',
  '    - Continue with state A.',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 25,
    part: 1,
    title: 'The Halting Problem',
    puzzleUrl: 'https://adventofcode.com/2017/day/25',
    summary:
      'Execute a binary-tape Turing machine blueprint for N diagnostic steps and count the remaining 1s on the tape.',
    algorithmSummary:
      'Compile state rules into flat Uint8Array/Int8Array/Uint16Array transition tables and run a recentering flat binary tape with O(1) incremental onesCount tracking.',
    complexity: 'O(N) steps time, O(W) space where W is the visited tape span',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
