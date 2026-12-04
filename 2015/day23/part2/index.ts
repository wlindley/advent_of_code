import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_PROGRAM = [
  'jio a, +6',
  'inc a',
  'tpl a',
  'tpl a',
  'tpl a',
  'jmp +4',
  'tpl a',
  'tpl a',
  'inc a',
  'jio a, +8',
  'inc b',
  'jie a, +4',
  'tpl a',
  'inc a',
  'jmp -5',
  'hlf a',
  'jmp -7',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 23,
    part: 2,
    title: 'Opening the Turing Lock',
    puzzleUrl: 'https://adventofcode.com/2015/day/23#part2',
    summary:
      'Execute the two-register assembly program starting with register a = 1 and b = 0, then report the final value of register b.',
    algorithmSummary:
      'Zero-churn reuse of 2015/day23/shared/ binding ONE_INIT_POLICY into TuringLockSolver and TuringLockVisualizer.',
    complexity: 'O(S) executed instructions in O(P) program memory, O(min(S, 500)) trace frames',
  },
  exampleInput: EXAMPLE_PROGRAM,
  exampleAnswer: '6',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
