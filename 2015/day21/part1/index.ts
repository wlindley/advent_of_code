import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 21,
    part: 1,
    title: 'RPG Simulator 20XX',
    puzzleUrl: 'https://adventofcode.com/2015/day/21',
    summary:
      'Find the least amount of gold you can spend on a weapon, optional armor, and up to two distinct rings and still defeat the boss.',
    algorithmSummary:
      'Exhaustive enumeration of all 660 valid equipment combinations evaluated with exact O(1) ceiling-division turn combat math.',
    complexity: 'O(W · A · R^2) = O(660) time, O(660) space, O(T) trace',
  },
  exampleInput: 'Hit Points: 100\nDamage: 8\nArmor: 2',
  exampleAnswer: '91',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
