import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 21,
    part: 2,
    title: 'RPG Simulator 20XX',
    puzzleUrl: 'https://adventofcode.com/2015/day/21#part2',
    summary:
      'Find the most gold you can spend on a valid equipment loadout and still lose the fight against the boss.',
    algorithmSummary:
      'Reuse the 660-loadout RPG enumerator bound to PRICIEST_DEFEAT_POLICY maximizing gold cost among losing combats.',
    complexity: 'O(W · A · R^2) = O(660) time, O(660) space, O(T) trace',
  },
  exampleInput: 'Hit Points: 100\nDamage: 8\nArmor: 2',
  exampleAnswer: '158',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
