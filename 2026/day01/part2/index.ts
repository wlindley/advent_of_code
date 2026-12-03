import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { InventoryVisualizer } from './viz/InventoryVisualizer';

const EXAMPLE_INPUT =
  '57\n57\n55\n57\n76\n78\n57\n45\n43\n78\n43\n76\n43\n78\n57\n45\n57\n76\n43\n43\n76';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 1,
    part: 2,
    title: 'Dusty Shed',
    puzzleUrl: 'https://adventofcode.com/2026/day/1#part2',
    summary:
      'Count how often each container ID appears in the shed inventory, find the three least common IDs, and multiply them together.',
    algorithmSummary:
      'Tally BigInt container IDs in a Map, select the 3 least-frequent entries in O(N + U log 3) with a bounded MinHeap, and return their exact BigInt product.',
    complexity: 'O(N + U log K) time, O(U) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '193050',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: InventoryVisualizer,
};
