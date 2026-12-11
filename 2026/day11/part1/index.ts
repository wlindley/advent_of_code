import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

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
    part: 1,
    title: 'Sprawling Warehouse',
    puzzleUrl: 'https://adventofcode.com/2026/day/11',
    summary:
      'Simulate conditional accumulator add and reflect assembly instructions starting at item 2026 to compute the storage location ID.',
    algorithmSummary:
      'O(L) exact BigInt accumulator interpreter using total OP_APPLY and GUARD_TEST dispatch tables (WarehouseSolver + PART1_WAREHOUSE_POLICY in 2026/day11/shared/) with signed-log10 trajectory visualization.',
    complexity: 'O(L) time and space for L assembly instructions',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '3545',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
