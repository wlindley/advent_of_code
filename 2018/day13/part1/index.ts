import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  '/->-\\        ',
  '|   |  /----\\',
  '| /-+--+-\\  |',
  '| | |  | v  |',
  '\\-+-/  \\-+--/',
  '  \\------/   ',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 13,
    part: 1,
    title: 'Mine Cart Madness',
    puzzleUrl: 'https://adventofcode.com/2018/day/13',
    summary:
      'Simulate mine carts moving in reading order along looped rails with cyclic intersection turns and locate the first collision.',
    algorithmSummary:
      'Immutable TrackMap parser preserving leading whitespace, per-tick (y, x) sorted cart stepping, and O(1) cell-occupancy collision map.',
    complexity: 'O(T * C log C) over T ticks and C active carts',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '7,3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
