import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  '#ip 4',
  'seti 123 0 3',
  'bani 3 456 3',
  'eqri 3 72 3',
  'addr 3 4 4',
  'seti 0 0 4',
  'seti 0 0 3',
  'bori 3 16 2',
  'seti 13 0 3',
  'bani 2 7 5',
  'addr 3 5 3',
  'bani 3 63 3',
  'muli 3 5 3',
  'bani 3 63 3',
  'gtir 8 2 5',
  'addr 5 4 4',
  'addi 4 1 4',
  'seti 27 0 4',
  'seti 0 0 5',
  'addi 5 1 1',
  'muli 1 8 1',
  'gtrr 1 2 1',
  'addr 1 4 4',
  'addi 4 1 4',
  'seti 25 0 4',
  'addi 5 1 5',
  'seti 17 0 4',
  'setr 5 0 2',
  'seti 7 0 4',
  'eqrr 3 0 5',
  'addr 5 4 4',
  'seti 5 0 4',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 21,
    part: 2,
    title: 'Chronal Conversion',
    puzzleUrl: 'https://adventofcode.com/2018/day/21#part2',
    summary:
      'Find the lowest non-negative integer in register 0 that causes the wrist-device activation program to halt after executing the most instructions.',
    algorithmSummary:
      'Reuses ChronalConversionSolver with LAST_UNIQUE_HALT_VALUE_POLICY: collects unique halt-comparison candidates on 2018/shared/wristDevice with O(1) div-loop fast-forward until the first repeat closes the cycle.',
    complexity: 'O(U) outer hash iterations with O(1) div-loop fast-forward until orbit repeat',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '62',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
