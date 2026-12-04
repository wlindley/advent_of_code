import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 16,
    part: 2,
    title: 'Aunt Sue',
    puzzleUrl: 'https://adventofcode.com/2015/day/16#part2',
    summary:
      'Identify the Aunt Sue matching the retroencabulator-corrected MFCSAM reading (cats/trees strictly greater, pomeranians/goldfish strictly fewer).',
    algorithmSummary:
      'Reuse AuntSueSolver bound to RETROENCABULATOR_MFCSAM_POLICY dispatching >, <, and = comparisons per compound.',
    complexity: 'O(N * F) time, O(N * F) space, O(min(N, 120)) trace',
  },
  exampleInput: [
    'Sue 1: children: 2, cats: 7, goldfish: 5',
    'Sue 2: cars: 2, perfumes: 2, trees: 3',
    'Sue 3: children: 3, cats: 7, goldfish: 5',
    'Sue 4: children: 3, cats: 9, goldfish: 2',
    'Sue 5: samoyeds: 1, akitas: 0, vizslas: 0',
  ].join('\n'),
  exampleAnswer: '4',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
