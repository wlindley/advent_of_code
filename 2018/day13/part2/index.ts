import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  '/>-<\\  ',
  '|   |  ',
  '| /<+-\\',
  '| | | v',
  '\\>+</ |',
  '  |   ^',
  '  \\<->/',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 13,
    part: 2,
    title: 'Mine Cart Madness',
    puzzleUrl: 'https://adventofcode.com/2018/day/13#part2',
    summary:
      'Remove colliding mine carts immediately during each tick and locate the single surviving cart once the tick finishes.',
    algorithmSummary:
      'Reuses MineCartSolver with LAST_SURVIVOR_POLICY, clearing crashed carts immediately from the occupancy map and completing the active tick before checking the lone survivor.',
    complexity: 'O(T * C log C) over T ticks and C active carts',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '6,4',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
