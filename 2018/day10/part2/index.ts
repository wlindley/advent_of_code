import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_PART2_ANSWER, EXAMPLE_STARS_INPUT } from '../shared';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 10,
    part: 2,
    title: 'The Stars Align',
    puzzleUrl: 'https://adventofcode.com/2018/day/10#part2',
    summary:
      'Determine the exact number of seconds the Elves must wait for the drifting sky lights to converge and display the message.',
    algorithmSummary:
      'Zero-churn reuse of 2018/day10/shared binding ALIGNMENT_TIME_POLICY: exponential bracketing plus discrete ternary search minimizing exact BigInt bounding-box area in O(N log T) time.',
    complexity: 'O(N log T) time and O(N) space for N points and alignment time T',
  },
  exampleInput: EXAMPLE_STARS_INPUT,
  exampleAnswer: EXAMPLE_PART2_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
