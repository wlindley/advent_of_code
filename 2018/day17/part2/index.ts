import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'x=495, y=2..7',
  'y=7, x=495..501',
  'x=501, y=3..7',
  'x=498, y=2..4',
  'x=506, y=1..2',
  'x=498, y=10..13',
  'x=504, y=10..13',
  'y=13, x=498..504',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 17,
    part: 2,
    title: 'Reservoir Research',
    puzzleUrl: 'https://adventofcode.com/2018/day/17#part2',
    summary:
      'Count how many tiles of water remain at rest inside clay reservoirs after the spring stops producing water.',
    algorithmSummary:
      'Reuses ReservoirSolver with SETTLED_WATER_POLICY to count only settled (~) basin tiles between minY and maxY.',
    complexity: 'O(W * H) grid allocation and simulation across scanned cross-section bounds',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '29',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
