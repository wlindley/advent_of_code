import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 20,
    part: 1,
    title: 'Firewall Rules',
    puzzleUrl: 'https://adventofcode.com/2016/day/20',
    summary:
      'Given inclusive blocked IPv4 address ranges in [0, 4294967295], find the lowest non-negative IP address not covered by any blocked range.',
    algorithmSummary:
      'Normalizes all blocked ranges with shared IntervalUnion (sorting by start and coalescing overlapping or touching integer bands) and returns 0 if unblocked or first.end + 1 otherwise.',
    complexity: 'O(N log N) time and O(N) space',
  },
  exampleInput: '5-8\n0-2\n4-7',
  exampleAnswer: '3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
