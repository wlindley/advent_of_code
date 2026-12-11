import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'acc = acc + 48 if acc < 460',
  'acc = 1538 - acc',
  'acc = 2109 - acc if acc > 1055',
  'acc = acc + 513',
  'acc = acc + -8 if acc > 1554',
  'acc = 3937 - acc',
  'acc = 4773 - acc if acc > 2385',
  'acc = acc + 1 if acc > 2380',
  'acc = 4765 - acc if acc < 2382',
  'acc = acc + -1 if acc < 2384',
  'acc = 4769 - acc if acc < 2385',
  'acc = acc + -359',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 11,
    part: 2,
    title: 'Sprawling Warehouse',
    puzzleUrl: 'https://adventofcode.com/2026/day/11#part2',
    summary:
      'Invert the conditional warehouse program from target item 2026 back to all initial integer location IDs that evaluate to 2026, and count them.',
    algorithmSummary:
      'Zero-churn Part 2 policy (PREIMAGE_COUNT_POLICY in 2026/day11/part2/domain/) reusing WarehouseSolver and WarehouseVisualizer with zero edits to shared/ or part1/: propagates exact sorted disjoint closed BigInt intervals backward in O(M) per instruction with O(1) seam coalescing.',
    complexity: 'O(L + sum(M_i)) time and O(max M_i) space across L instructions',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '40',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
