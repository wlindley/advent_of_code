import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'rgbrgbrgbr',
  '?rv',
  'o??v???y',
  '??bg?v??',
  '??b?????',
  '???',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 4,
    part: 1,
    title: 'Perilous Pier',
    puzzleUrl: 'https://adventofcode.com/2026/day/4',
    summary:
      'Find the minimum cyclic instruction length capable of reproducing each damaged rainbow barcode across all legible stripes and sum those lengths.',
    algorithmSummary:
      'Test candidate periods p = 1..L per barcode, verifying that every residue class i mod p contains at most one distinct known color before reconstructing the shortest seed.',
    complexity: 'O(sum L^2) time, O(L) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '16',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
