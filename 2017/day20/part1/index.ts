import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'p=< 3,0,0>, v=< 2,0,0>, a=<-1,0,0>',
  'p=< 4,0,0>, v=< 0,0,0>, a=<-2,0,0>',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 20,
    part: 1,
    title: 'Particle Swarm',
    puzzleUrl: 'https://adventofcode.com/2017/day/20',
    summary:
      'Identify which 3D accelerating particle remains closest by Manhattan distance to <0,0,0> in the long run.',
    algorithmSummary:
      'Exact asymptotic Manhattan polynomial comparison (c2, c1, c0, id) in 2017/day20/shared/ using LONG_TERM_CLOSEST_POLICY (with SURVIVORS_POLICY pre-built for Part 2).',
    complexity: 'O(N) time and space for N particles',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '0',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
