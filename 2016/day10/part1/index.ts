import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 10,
    part: 1,
    title: 'Balance Bots',
    puzzleUrl: 'https://adventofcode.com/2016/day/10',
    summary:
      'Simulate microchip routing across factory bots and identify the bot responsible for comparing values 17 and 61.',
    algorithmSummary:
      'Parses value assignments and routing rules via parseFactorySpec, then executes deterministic BFS ready-queue propagation in BalanceBotsSolver(createComparatorPolicy(17, 61)).',
    complexity: 'O(V + E) single-pass BFS propagation over V bots/outputs and E chip transfers',
  },
  exampleInput: [
    'value 61 goes to bot 2',
    'bot 2 gives low to bot 1 and high to bot 0',
    'value 3 goes to bot 1',
    'bot 1 gives low to output 1 and high to bot 0',
    'bot 0 gives low to output 2 and high to output 0',
    'value 17 goes to bot 2',
  ].join('\n'),
  exampleAnswer: '2',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
