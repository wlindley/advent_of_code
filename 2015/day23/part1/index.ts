import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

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
    part: 1,
    title: 'Opening the Turing Lock',
    puzzleUrl: 'https://adventofcode.com/2015/day/23',
    summary:
      'Execute a two-register (a, b) assembly program starting from a = 0, b = 0 and report the final value of register b upon halting.',
    algorithmSummary:
      'Direct BigInt register-machine execution with total opcode handler dispatch, signed jump offsets, and bounded execution-step guarding.',
    complexity: 'O(S) executed instructions in O(P) program memory, O(min(S, 500)) trace frames',
  },
  exampleInput: EXAMPLE_PROGRAM,
  exampleAnswer: '111',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
