import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'b inc 5 if a > 1',
  'a inc 1 if b < 5',
  'c dec -10 if a >= 1',
  'c inc -20 if c == 10',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 8,
    part: 2,
    title: 'I Heard You Like Registers',
    puzzleUrl: 'https://adventofcode.com/2017/day/8#part2',
    summary:
      'Execute conditional register instructions and track the highest value ever held in any register at any point during execution.',
    algorithmSummary:
      'Pre-populate all referenced registers at 0, apply conditional updates via a total comparator map, and maintain a running high-water mark across every mutation.',
    complexity: 'O(N + R log R) time and O(N + R) space for N instructions and R registers',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '10',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
