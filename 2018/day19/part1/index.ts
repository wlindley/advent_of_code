import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  '#ip 0',
  'seti 5 0 1',
  'seti 6 0 2',
  'addi 0 1 0',
  'addr 1 2 3',
  'setr 1 0 0',
  'seti 8 0 4',
  'seti 9 0 5',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 19,
    part: 1,
    title: 'Go With The Flow',
    puzzleUrl: 'https://adventofcode.com/2018/day/19',
    summary:
      'Execute a 6-register #ip-bound wrist-device program starting with R0 = 0 and report the final value in register 0 upon halt.',
    algorithmSummary:
      'Reuses the 2018 wrist-device VM with structural detection of the O(N^2) divisor-sum inner loop, fast-forwarding it in O(sqrt(N)) while preserving exact register state.',
    complexity: 'O(I_init + sqrt(N)) time and O(d(N)) space when kernel matches; O(steps) otherwise',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '6',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
