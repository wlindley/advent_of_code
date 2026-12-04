import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 16,
    part: 1,
    title: 'Aunt Sue',
    puzzleUrl: 'https://adventofcode.com/2015/day/16',
    summary:
      'Identify the single Aunt Sue whose remembered compound counts exactly match the 10-compound MFCSAM reading.',
    algorithmSummary:
      'Parse each Sue profile into an immutable list of compound facts and filter with an exact-equality MFCSAM policy.',
    complexity: 'O(N * F) time, O(N * F) space, O(min(N, 120)) trace',
  },
  exampleInput: [
    'Sue 1: children: 2, cats: 7, goldfish: 5',
    'Sue 2: cars: 2, perfumes: 2, trees: 3',
    'Sue 3: children: 3, cats: 7, goldfish: 5',
    'Sue 4: children: 3, cats: 9, goldfish: 2',
    'Sue 5: samoyeds: 1, akitas: 0, vizslas: 0',
  ].join('\n'),
  exampleAnswer: '3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
