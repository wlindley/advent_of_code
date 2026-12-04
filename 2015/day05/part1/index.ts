import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 5,
    part: 1,
    title: "Doesn't He Have Intern-Elves For This?",
    puzzleUrl: 'https://adventofcode.com/2015/day/5',
    summary:
      'Count candidate strings that contain at least 3 vowels, at least one adjacent double letter, and no forbidden two-letter pairs.',
    algorithmSummary:
      'Validate lowercase ASCII lines, evaluate V1 vowel/double/forbidden-pair checks in a single linear pass per string, and sample cumulative frames.',
    complexity: 'O(total characters) time, O(L) line storage, O(min(L, 240)) trace frames',
  },
  exampleInput: [
    'ugknbfddgicrmopn',
    'aaa',
    'jchzalrnumimnmhp',
    'haegwjzuvuyypxyu',
    'dvszwmarrgswjxmb',
  ].join('\n'),
  exampleAnswer: '2',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
