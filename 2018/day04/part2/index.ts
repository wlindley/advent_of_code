import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_GUARD_LOG, EXAMPLE_PART2_ANSWER } from '../shared';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 4,
    part: 2,
    title: 'Repose Record',
    puzzleUrl: 'https://adventofcode.com/2018/day/4#part2',
    summary:
      'Apply Strategy 2 to find the guard most frequently asleep on the same midnight minute and return that guard ID multiplied by the minute.',
    algorithmSummary:
      'Zero-churn reuse of 2018/day04/shared binding STRATEGY_2_POLICY: sorts guard records chronologically, accumulates 60-minute sleep histograms per guard, and maximizes single-minute sleep frequency.',
    complexity: 'O(N log N + G * 60) time and O(N + G * 60) space for N records and G guards',
  },
  exampleInput: EXAMPLE_GUARD_LOG,
  exampleAnswer: EXAMPLE_PART2_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
