import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = ['0: 3', '1: 2', '4: 4', '6: 4'].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 13,
    part: 1,
    title: 'Packet Scanners',
    puzzleUrl: 'https://adventofcode.com/2017/day/13',
    summary:
      'Simulate a packet crossing firewall security layers from depth 0 onward at picosecond 0 and sum depth * range for every layer whose scanner catches it at row 0.',
    algorithmSummary:
      'Compute each layer scanner period as 2 * (range - 1) (or 1 when range === 1), check divisibility depth % period === 0 at t = depth, and accumulate depth * range.',
    complexity: 'O(L) time for L firewall layers, O(L) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '24',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
