import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'Filesystem            Size  Used  Avail  Use%',
  '/dev/grid/node-x0-y0   10T    8T     2T   80%',
  '/dev/grid/node-x0-y1   11T    6T     5T   54%',
  '/dev/grid/node-x0-y2   32T   28T     4T   87%',
  '/dev/grid/node-x1-y0    9T    7T     2T   77%',
  '/dev/grid/node-x1-y1    8T    0T     8T    0%',
  '/dev/grid/node-x1-y2   11T    7T     4T   63%',
  '/dev/grid/node-x2-y0   10T    6T     4T   60%',
  '/dev/grid/node-x2-y1    9T    8T     1T   88%',
  '/dev/grid/node-x2-y2    9T    6T     3T   66%',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 22,
    part: 1,
    title: 'Grid Computing',
    puzzleUrl: 'https://adventofcode.com/2016/day/22',
    summary:
      'Count ordered pairs of distinct storage nodes (A, B) where A is non-empty and its used data fits into B available space.',
    algorithmSummary:
      'Sorts all node avail values into an Int32Array and counts viable targets per non-empty source node via binary search lowerBound, subtracting self-matches when A.avail >= A.used.',
    complexity: 'O(N log N) time, O(N) auxiliary typed-array space across N grid nodes',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '7',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
