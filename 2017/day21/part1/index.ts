import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  '../.. => .#./..#/###',
  '../.# => ##./#../...',
  '##/.. => .#./..#/###',
  '#./.# => .#./..#/###',
  '##/#. => .#./..#/###',
  '##/## => .#./..#/###',
  '.#./..#/### => #..#/..../..../#..#',
  '##./#../... => #..#/..../..../#..#',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 21,
    part: 1,
    title: 'Fractal Art',
    puzzleUrl: 'https://adventofcode.com/2017/day/21',
    summary:
      'Enhance a 3x3 pixel grid for 5 iterations using D4-symmetric 2x2->3x3 and 3x3->4x4 rules and count lit pixels.',
    algorithmSummary:
      'D4 symmetry lookup tables with exact 3-step super-block decomposition (3x3 -> 4x4 -> 6x6 -> nine 3x3 child masks) in 2017/day21/shared/ using ITER_5_POLICY (and ITER_18_POLICY ready for Part 2).',
    complexity: 'O(N_rules + B) time and O(B) space across distinct 3x3 block masks (<= 512)',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '108',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
