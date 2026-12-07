import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'A is at 10606,13707',
  'B is +17,-161 from A',
  'C is -91,+60 from D',
  'E is at 10379,13888',
  'G is +0,-0 from H',
  'SHOVEL is between F and C',
  'F is at 9960,13817',
  'D is between E and B',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 7,
    part: 1,
    title: 'Lava Flows',
    puzzleUrl: 'https://adventofcode.com/2026/day/7',
    summary:
      'Follow absolute, offset, and midpoint location instructions while ignoring unrelated entries to find the x,y coordinates of SHOVEL.',
    algorithmSummary:
      'Iterative post-order dependency DAG evaluation (resolveTargetForward) in 2026/day07/shared/ using polymorphic BigInt LocationInstruction rules (at, offset, between) while leaving unrelated or incomplete entries untouched.',
    complexity: 'O(V) time, O(V) space for V locations reachable from SHOVEL',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '10185,13797',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
