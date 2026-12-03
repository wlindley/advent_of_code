import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_PART1_ANSWER, EXAMPLE_STARS_INPUT } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 10,
    part: 1,
    title: 'The Stars Align',
    puzzleUrl: 'https://adventofcode.com/2018/day/10',
    summary:
      'Simulate stars moving with constant velocities to find the exact moment they align into a readable uppercase message.',
    algorithmSummary:
      'Exponential bracketing and discrete ternary search over BigInt bounding-box area, followed by vertical-band raster OCR for 6x10 and 8-tall sky fonts.',
    complexity: 'O(N log T) alignment search and O(W * H) sky rasterization',
  },
  exampleInput: EXAMPLE_STARS_INPUT,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
