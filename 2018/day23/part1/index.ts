import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = `pos=<0,0,0>, r=4
pos=<1,0,0>, r=1
pos=<4,0,0>, r=3
pos=<0,2,0>, r=1
pos=<0,5,0>, r=3
pos=<0,0,3>, r=1
pos=<1,1,1>, r=1
pos=<1,1,2>, r=1
pos=<1,3,1>, r=1`;

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 23,
    part: 1,
    title: 'Experimental Emergency Teleportation',
    puzzleUrl: 'https://adventofcode.com/2018/day/23',
    summary:
      'Locate the nanobot with the largest signal radius and count how many nanobots lie within its L1 Manhattan range.',
    algorithmSummary:
      'Linear scan over immutable parsed Nanobot records to select the maximum radius emitter and filter by L1 Manhattan distance.',
    complexity: 'O(N) time, O(N) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '7',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
