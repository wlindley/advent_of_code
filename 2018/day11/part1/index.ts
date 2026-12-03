import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 11,
    part: 1,
    title: 'Chronal Charge',
    puzzleUrl: 'https://adventofcode.com/2018/day/11',
    summary:
      'Locate the 3x3 subgrid of fuel cells on a 300x300 power grid with the highest total power level.',
    algorithmSummary:
      'Single-pass 2D Int32 summed-area table construction over Int8 cell powers with O(1) rectangle sum queries and polymorphic ChargePolicy.',
    complexity: 'O(N^2) grid & SAT construction and O(N^2) 3x3 peak scan',
  },
  exampleInput: '18',
  exampleAnswer: '33,45',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
