import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 14,
    part: 1,
    title: 'Chocolate Charts',
    puzzleUrl: 'https://adventofcode.com/2018/day/14',
    summary:
      'Simulate two elves appending hot chocolate recipe scores and stepping forward to read the 10 scores after N practice recipes.',
    algorithmSummary:
      'Preallocated Uint8Array scoreboard with zero reallocation, cyclic modulo elf advancement, and bounded replay tracing.',
    complexity: 'O(N) time and O(N) space for N + 10 recipes',
  },
  exampleInput: '9',
  exampleAnswer: '5158916779',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
