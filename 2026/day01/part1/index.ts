import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { InventoryVisualizer } from './viz/InventoryVisualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 1,
    part: 1,
    title: 'Dusty Shed',
    puzzleUrl: 'https://adventofcode.com/2026/day/1',
    summary: 'Tally container ID frequencies across the shed inventory and multiply the three most common IDs.',
    algorithmSummary:
      'Count non-negative BigInt IDs in a Map, select the top 3 via bounded min-heap (tie-breaking smaller ID), and multiply.',
    complexity: 'O(N + M log k) time, O(M) space',
  },
  exampleInput: '57\n57\n55\n57\n76\n78\n57\n45\n43\n78\n43\n76\n43\n78\n57\n45\n57\n76\n43\n43\n76',
  exampleAnswer: '186276',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: InventoryVisualizer,
};
