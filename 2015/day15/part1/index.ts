import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 15,
    part: 1,
    title: 'Science for Hungry People',
    puzzleUrl: 'https://adventofcode.com/2015/day/15',
    summary:
      'Find the highest-scoring cookie recipe using exactly 100 teaspoons across all given ingredients.',
    algorithmSummary:
      'Parse each ingredient into an immutable Ingredient value object and exhaustively traverse weak compositions summing to 100 teaspoons with running property totals.',
    complexity: 'O(C(T + K - 1, K - 1)) time, O(K) solve space, O(min(M, 120)) trace',
  },
  exampleInput: [
    'Butterscotch: capacity -1, durability -2, flavor 6, texture 3, calories 8',
    'Cinnamon: capacity 2, durability 3, flavor -2, texture -1, calories 3',
  ].join('\n'),
  exampleAnswer: '62842880',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
