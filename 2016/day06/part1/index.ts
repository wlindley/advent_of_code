import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'eedadn',
  'drvtee',
  'eandsr',
  'raavrd',
  'atevrs',
  'tsrnev',
  'sdttsa',
  'rasrtv',
  'nssdts',
  'ntnada',
  'svetve',
  'tesnvt',
  'vntsnd',
  'vrdear',
  'dvrsen',
  'enarar',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 6,
    part: 1,
    title: 'Signals and Noise',
    puzzleUrl: 'https://adventofcode.com/2016/day/6',
    summary:
      'Recover the error-corrected message by selecting the most frequent lowercase letter in each column across repeated noisy transmissions.',
    algorithmSummary:
      'Validates equal-width lowercase lines, tallies per-column frequencies with shared/core countFrequencies, and ranks columns under MOST_COMMON_POLICY with alphabetical tie-breaking.',
    complexity: 'O(R * C + C * K log K) time where R = rows, C = columns, K <= 26 distinct letters per column; O(R * C) input storage',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: 'easter',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
