import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { FarmlandVisualizer } from './viz/FarmlandVisualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 2,
    part: 1,
    title: 'Fulminating Farmland',
    puzzleUrl: 'https://adventofcode.com/2026/day/2',
    summary:
      'Step strictly forward along an infinite repeating rainbow waypoint track to each target color and sum the distance traveled.',
    algorithmSummary:
      'Simulate forward hops across a period-6 rainbow track using BigInt positions and modular phase lookup.',
    complexity: 'O(N) time, O(N) space for parsed tape (O(1) simulation state)',
  },
  exampleInput: 'obbvb',
  exampleAnswer: '16',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: FarmlandVisualizer,
};
