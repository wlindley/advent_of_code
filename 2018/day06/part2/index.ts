import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_COORDS_INPUT } from '../shared';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 6,
    part: 2,
    title: 'Chronal Coordinates',
    puzzleUrl: 'https://adventofcode.com/2018/day/6#part2',
    summary:
      'Find the size of the safe region containing every integer location whose total Manhattan distance to all given coordinates is less than 10,000.',
    algorithmSummary:
      'Zero-churn reuse of 2018/day06/shared binding SAFE_REGION_10000_POLICY: exploits Manhattan X/Y separability via exact 1D convex distance enumeration and an O(|X| + |Y|) sorted two-pointer pair count.',
    complexity: 'O(N log N + |X| + |Y|) time and O(|X| + |Y|) space',
  },
  exampleInput: EXAMPLE_COORDS_INPUT,
  exampleAnswer: '5554416',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
