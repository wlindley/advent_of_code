import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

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
    part: 1,
    title: 'Digital Plumber',
    puzzleUrl: 'https://adventofcode.com/2017/day/12',
    summary:
      'Parse an undirected program-pipe adjacency list and compute how many programs belong to the connected component containing program ID 0.',
    algorithmSummary:
      'Map program IDs to dense indices, merge each undirected pipe endpoint pair using a DisjointSet (Union-Find by size with path compression), and query the size of root(0).',
    complexity: 'O(N + E * alpha(N)) time for N programs and E pipe links, O(N + E) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '6',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
