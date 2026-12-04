import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'rro??',
  '?g',
  '?g???',
  '??r?????',
  '??g?',
  '??',
  'yy?v?o',
  '???v',
  'b?g??',
  '?y??v?or',
  '????r?o',
  '??',
  '?????',
  '?r??v?r',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 4,
    part: 2,
    title: 'Perilous Pier',
    puzzleUrl: 'https://adventofcode.com/2026/day/4',
    summary:
      'Concatenate all barcode lines into one continuous damaged barcode and find the minimum cyclic period that reproduces every known stripe.',
    algorithmSummary:
      'Extract known (non-?) positions into typed arrays and probe candidate periods p = 1..L using a stamp-array residue table that short-circuits on the first color conflict.',
    complexity: 'O(p_min * K) time, O(L) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '16',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
