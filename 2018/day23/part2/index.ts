import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = `pos=<10,12,12>, r=2
pos=<12,14,12>, r=2
pos=<16,12,12>, r=4
pos=<14,14,14>, r=6
pos=<50,50,50>, r=200
pos=<10,10,10>, r=5`;

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 23,
    part: 2,
    title: 'Experimental Emergency Teleportation',
    puzzleUrl: 'https://adventofcode.com/2018/day/23',
    summary:
      'Find the 3D integer coordinate within Manhattan range of the most nanobots, breaking ties by shortest distance to the origin.',
    algorithmSummary:
      'Exact 3D power-of-2 octree branch-and-bound backed by shared MinHeap ordered by (-activeBots, minOriginDist, boxSize) with active-subset inheritance.',
    complexity: 'O(P * N) time where P is popped octree cubes (~200-500 on 1k bots)',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '36',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
