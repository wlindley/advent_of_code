import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = '[9] [*9] [/2] [1->9] [oct] [bksp]';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 5,
    part: 2,
    title: 'Rhythmic Factory',
    puzzleUrl: 'https://adventofcode.com/2026/day/5#part2',
    summary:
      'Find every distinct number reachable in any number of presses on a 4-digit-capped fancy microwave (buttons overflowing 9999 do nothing) and return their sum.',
    algorithmSummary:
      'Full fixed-point BFS over the finite 0..9999 display state graph (BoundedMicrowaveSolver), skipping button transitions exceeding 9999 and summing the closed ReachableCatalog.',
    complexity: 'O(V * B) time, O(V) space for V <= 10,000 display states and B buttons',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '35332647',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
