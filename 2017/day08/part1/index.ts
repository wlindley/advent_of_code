import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'b inc 5 if a > 1',
  'a inc 1 if b < 5',
  'c dec -10 if a >= 1',
  'c inc -20 if c == 10',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 8,
    part: 1,
    title: 'I Heard You Like Registers',
    puzzleUrl: 'https://adventofcode.com/2017/day/8',
    summary:
      'Execute conditional register increment/decrement instructions starting from zero and report the largest register value at completion.',
    algorithmSummary:
      'Pre-populate a deterministic register map at 0, dispatch all six comparisons via a total comparator map, and take the final maximum.',
    complexity: 'O(N + R log R) time and O(N + R) space for N instructions and R registers',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '1',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
