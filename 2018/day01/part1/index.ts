import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_CALIBRATION_INPUT, EXAMPLE_PART1_ANSWER } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 1,
    part: 1,
    title: 'Chronal Calibration',
    puzzleUrl: 'https://adventofcode.com/2018/day/1',
    summary:
      'Start at frequency 0, apply each signed integer frequency adjustment once in order, and report the final resulting frequency.',
    algorithmSummary:
      'Parse newline- or comma-separated signed integers into an immutable FrequencyDrift value object and compute its dynamic netDrift sum.',
    complexity: 'O(N) time and O(N) space for N frequency deltas',
  },
  exampleInput: EXAMPLE_CALIBRATION_INPUT,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
