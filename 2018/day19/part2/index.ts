import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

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
    part: 2,
    title: 'Go With The Flow',
    puzzleUrl: 'https://adventofcode.com/2018/day/19#part2',
    summary:
      'Execute the 6-register #ip-bound wrist-device background process starting with R0 = 1 and report the final value in register 0 upon halt.',
    algorithmSummary:
      'Reuses FlowSolver with INITIAL_R0_ONE_POLICY: executes the real #ip initialization sequence on 2018/shared/wristDevice, detects the divisor-sum kernel structurally, and fast-forwards the O(N^2) loop in O(sqrt(N)).',
    complexity: 'O(I_init + sqrt(N)) time and O(d(N)) space when kernel matches',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '6',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
