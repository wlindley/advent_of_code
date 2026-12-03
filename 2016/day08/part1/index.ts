import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'rect 3x2',
  'rotate column x=1 by 1',
  'rotate row y=0 by 4',
  'rotate column x=1 by 1',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 8,
    part: 1,
    title: 'Two-Factor Authentication',
    puzzleUrl: 'https://adventofcode.com/2016/day/8',
    summary:
      'Simulate a 50x6 tiny LCD screen through rect, rotate row, and rotate column instructions and count the total lit pixels.',
    algorithmSummary:
      'Parses validated instructions into frozen ScreenInstruction records and executes TwoFactorDisplaySolver with LIT_PIXEL_COUNT_POLICY over a Uint8Array(300) pixel buffer.',
    complexity: 'O(N * max(W, H)) time across N instructions on a WxH screen; O(W * H) pixel buffer',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '6',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
