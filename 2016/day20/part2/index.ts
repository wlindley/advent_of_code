import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 20,
    part: 2,
    title: 'Firewall Rules',
    puzzleUrl: 'https://adventofcode.com/2016/day/20#part2',
    summary:
      'Count how many total 32-bit IPv4 addresses in [0, 4294967295] remain unblocked by the firewall blacklist ranges.',
    algorithmSummary:
      'Zero-churn reuse of FirewallSolver with ALLOWED_IP_COUNT_POLICY, computing (4294967296 - union.totalLength) via shared IntervalUnion.',
    complexity: 'O(N log N) time and O(N) space',
  },
  exampleInput: '5-8\n0-2\n4-7',
  exampleAnswer: '4294967288',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
