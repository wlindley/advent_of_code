import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'rect 4x1',
  'rotate column x=1 by 5',
  'rotate column x=2 by 5',
  'rotate column x=3 by 5',
  'rect 1x6',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 8,
    part: 2,
    title: 'Two-Factor Authentication',
    puzzleUrl: 'https://adventofcode.com/2016/day/8',
    summary:
      'Execute the 50x6 tiny LCD instructions and decode the capital 5x6 bitmap letters displayed across the screen.',
    algorithmSummary:
      'Executes TwoFactorDisplaySolver with DECODED_CODE_POLICY, reusing shared/core bitmapFont extractGlyphMask and decodeCanonicalGlyph across 5x6 pixel cells.',
    complexity: 'O(N * max(W, H)) time across N instructions on a WxH screen; O(W * H) pixel buffer',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: 'L',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
