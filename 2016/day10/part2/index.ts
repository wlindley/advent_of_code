import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'value 5 goes to bot 2',
  'bot 2 gives low to bot 1 and high to bot 0',
  'value 3 goes to bot 1',
  'bot 1 gives low to output 1 and high to bot 0',
  'bot 0 gives low to output 2 and high to output 0',
  'value 2 goes to bot 2',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 10,
    part: 2,
    title: 'Balance Bots',
    puzzleUrl: 'https://adventofcode.com/2016/day/10',
    summary:
      'Simulate microchip routing across factory bots until quiescence and multiply the chip values delivered to outputs 0, 1, and 2.',
    algorithmSummary:
      'Parses value assignments and routing rules via parseFactorySpec, executes BFS ready-queue propagation, and multiplies output bins [0, 1, 2] under createOutputProductPolicy.',
    complexity: 'O(V + E) single-pass BFS propagation over V bots/outputs and E chip transfers',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '30',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
