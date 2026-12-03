import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'p=<-6,0,0>, v=< 3,0,0>, a=< 0,0,0>',
  'p=<-4,0,0>, v=< 2,0,0>, a=< 0,0,0>',
  'p=<-2,0,0>, v=< 1,0,0>, a=< 0,0,0>',
  'p=< 3,0,0>, v=<-1,0,0>, a=< 0,0,0>',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 20,
    part: 2,
    title: 'Particle Swarm',
    puzzleUrl: 'https://adventofcode.com/2017/day/20#part2',
    summary:
      'Remove all particles whose 3D positions collide simultaneously on any integer tick and count how many particles survive.',
    algorithmSummary:
      'Solve exact integer collision ticks for every particle pair via BigInt quadratic roots (`bigintIsqrt`), sort events chronologically, and apply simultaneous batch elimination per tick.',
    complexity: 'O(N^2 + E log E) time for N particles and E candidate collision pairs, O(N + E) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '1',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
