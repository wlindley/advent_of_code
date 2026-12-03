import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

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
    part: 1,
    title: 'Chronal Conversion',
    puzzleUrl: 'https://adventofcode.com/2018/day/21',
    summary:
      'Analyze a 6-register #ip-bound wrist-device program to find the lowest non-negative integer in register 0 that halts execution in the fewest instructions.',
    algorithmSummary:
      'Reuses the 2018 wrist-device VM with structural detection of the unique eqrr R0 halt check and O(1) fast-forwarding of the 9-instruction floor-division inner loop.',
    complexity: 'O(steps_to_first_halt) with O(1) div-loop fast-forward',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '15',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
