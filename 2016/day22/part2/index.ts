import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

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
    part: 2,
    title: 'Grid Computing',
    puzzleUrl: 'https://adventofcode.com/2016/day/22#part2',
    summary:
      'Find the minimum number of adjacent data moves needed to transfer goal data from (maxX, 0) to the directly accessible node (0, 0) around immovable full nodes.',
    algorithmSummary:
      'Zero-churn reuse of GridClusterSolver with GOAL_TRANSFER_STEPS_POLICY: exact Bipartite Zero-Stale-Pop Joint A* over (goalIdx, emptyIdx) using an exact obstacle-free 2D sliding-tile consistent heuristic.',
    complexity: 'O(E log E) Joint A* search (~500 pops on 35x29), O(V^2) flat Int32Array state tables',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '7',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
