import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 15,
    part: 2,
    title: 'Science for Hungry People',
    puzzleUrl: 'https://adventofcode.com/2015/day/15#part2',
    summary:
      'Find the highest-scoring 100-teaspoon cookie recipe whose total calories equal exactly 500.',
    algorithmSummary:
      'Reuse the shared weak-composition CookieRecipeSolver bound to EXACT_500_CALORIES_POLICY, filtering leaf compositions to exact 500 calories.',
    complexity: 'O(C(T + K - 1, K - 1)) time, O(K) solve space, O(min(M, 120)) trace',
  },
  exampleInput: [
    'Butterscotch: capacity -1, durability -2, flavor 6, texture 3, calories 8',
    'Cinnamon: capacity 2, durability 3, flavor -2, texture -1, calories 3',
  ].join('\n'),
  exampleAnswer: '57600000',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
