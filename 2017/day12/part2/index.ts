import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  '0 <-> 2',
  '1 <-> 1',
  '2 <-> 0, 3, 4',
  '3 <-> 2, 4',
  '4 <-> 2, 3, 6',
  '5 <-> 6',
  '6 <-> 4, 5',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 12,
    part: 2,
    title: 'Digital Plumber',
    puzzleUrl: 'https://adventofcode.com/2017/day/12#part2',
    summary:
      'Count the total number of disconnected communication groups formed across all programs and bidirectional pipes.',
    algorithmSummary:
      'Merge all undirected pipe links via shared/core DisjointSet and read the resulting componentCount directly.',
    complexity: 'O(N + E * alpha(N)) time for N programs and E pipe links, O(N + E) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '2',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
