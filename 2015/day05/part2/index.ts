import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 5,
    part: 2,
    title: "Doesn't He Have Intern-Elves For This?",
    puzzleUrl: 'https://adventofcode.com/2015/day/5#part2',
    summary:
      'Count candidate strings that contain a non-overlapping repeated two-letter pair and at least one letter repeating with one letter between them.',
    algorithmSummary:
      'Zero-churn reuse of NiceStringsSolver with V2_NICE_POLICY, tracking earliest pair indices (i - first >= 2) and strided ABA repeats in one linear pass per line.',
    complexity: 'O(total characters) time, O(L) line storage, O(min(L, 240)) trace frames',
  },
  exampleInput: [
    'qjhvhtzxzqqjkmpb',
    'xxyxx',
    'uurcxstgmygtbstg',
    'ieodomkazucvgmuy',
  ].join('\n'),
  exampleAnswer: '2',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
