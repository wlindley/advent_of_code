import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = '[9] [*9] [/2] [1->9] [oct] [bksp]';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 5,
    part: 1,
    title: 'Rhythmic Factory',
    puzzleUrl: 'https://adventofcode.com/2026/day/5',
    summary:
      'Find every distinct number reachable on a fancy microwave starting at 0 in at most three button presses, and return their sum.',
    algorithmSummary:
      'Deduplicated level-by-level BFS over immutable polymorphic BigInt MicrowaveButton operations, expanding only newly discovered states up to depth 3 and summing the resulting ReachableCatalog.',
    complexity: 'O(V * B) time, O(V) space for V reachable values and B buttons',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '4268',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
