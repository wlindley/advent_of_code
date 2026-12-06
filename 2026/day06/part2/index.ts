import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  '7-8',
  '6-9,8',
  '1-4,6',
  '5-7,6,2',
  '9-2,4',
  '3-1',
  '8-3',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 6,
    part: 2,
    title: 'Obscured Airfield',
    puzzleUrl: 'https://adventofcode.com/2026/day/6#part2',
    summary:
      'Orient the unfolded airfield light grid via three anchor lights (1, 2, 3) and return the world x,y coordinates of the target light (2026).',
    algorithmSummary:
      'Reuses O(V) UnfoldedLightGrid from day06/shared/ with zero edits, solves the unique dihedral D4 rotation/reflection plus exact BigInt translation aligning the three non-collinear anchor lights, and projects the target light into world coordinates.',
    complexity: 'O(V) time, O(V) space for V = N^2 lights',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '12,22',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
