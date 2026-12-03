import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_PART1_ANSWER, EXAMPLE_SLEIGH_STEPS } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 7,
    part: 1,
    title: 'The Sum of Its Parts',
    puzzleUrl: 'https://adventofcode.com/2018/day/7',
    summary:
      'Determine the unique lexicographical step order that respects all prerequisite assembly dependencies.',
    algorithmSummary:
      'Run Kahn topological sort backed by a shared MinHeap priority queue of ready step letters.',
    complexity: 'O((V + E) log V) time and O(V + E) space for V steps and E dependency edges',
  },
  exampleInput: EXAMPLE_SLEIGH_STEPS,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
