import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_SLEIGH_STEPS } from '../shared';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 7,
    part: 2,
    title: 'The Sum of Its Parts',
    puzzleUrl: 'https://adventofcode.com/2018/day/7#part2',
    summary:
      'Schedule all sleigh assembly steps across 5 parallel workers (each step taking 60 + letter index seconds) and compute the total seconds required to finish.',
    algorithmSummary:
      'Zero-churn reuse of 2018/day07/shared binding PARALLEL_5_WORKERS_POLICY: event-driven discrete-time DAG scheduler pairing shared/core MinHeap with 5 worker slots.',
    complexity: 'O((V + E) log V) time and O(V + E) space',
  },
  exampleInput: EXAMPLE_SLEIGH_STEPS,
  exampleAnswer: '253',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
