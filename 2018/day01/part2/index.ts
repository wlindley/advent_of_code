import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_CALIBRATION_INPUT, EXAMPLE_PART2_ANSWER } from '../shared';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 1,
    part: 2,
    title: 'Chronal Calibration',
    puzzleUrl: 'https://adventofcode.com/2018/day/1#part2',
    summary:
      'Repeat the sequence of signed frequency changes cyclically starting from 0 and find the first frequency value reached twice.',
    algorithmSummary:
      'Zero-churn reuse of 2018/day01/shared binding FIRST_REPEAT_POLICY: O(N log N) exact congruence-bucket solver modulo |netDrift| using shared/core euclideanMod with first-cycle Set shortcut.',
    complexity: 'O(N log N) time and O(N) space independent of total cycle count',
  },
  exampleInput: EXAMPLE_CALIBRATION_INPUT,
  exampleAnswer: EXAMPLE_PART2_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
