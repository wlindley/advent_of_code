import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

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
    part: 2,
    title: 'Signals and Noise',
    puzzleUrl: 'https://adventofcode.com/2016/day/6',
    summary:
      'Recover the original message under the modified repetition code by selecting the least frequent lowercase letter in each column.',
    algorithmSummary:
      'Validates equal-width lowercase lines, tallies per-column frequencies with shared/core countFrequencies, and ranks columns under LEAST_COMMON_POLICY with alphabetical tie-breaking.',
    complexity:
      'O(R * C + C * K log K) time where R = rows, C = columns, K <= 26 distinct letters per column; O(R * C) input storage',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: 'advent',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
