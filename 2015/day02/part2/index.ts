import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 2,
    part: 2,
    title: 'I Was Told There Would Be No Math',
    puzzleUrl: 'https://adventofcode.com/2015/day/2#part2',
    summary:
      'Compute total feet of ribbon required for rectangular presents: smallest face perimeter plus bow length equal to box volume.',
    algorithmSummary:
      'Zero-churn reuse of GiftOrderSolver with RIBBON_LENGTH_POLICY, summing 2*(l + w + h - max(l, w, h)) + l*w*h across all parsed GiftBox records.',
    complexity: 'O(N) time, O(N) parsed boxes, O(min(N, 240)) sampled trace frames',
  },
  exampleInput: '2x3x4\n1x1x10',
  exampleAnswer: '48',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
