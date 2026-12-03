import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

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
    part: 2,
    title: 'Fractal Art',
    puzzleUrl: 'https://adventofcode.com/2017/day/21#part2',
    summary:
      'Enhance the 3x3 starting glider for 18 iterations (reaching a 2,187x2,187 pixel grid) under D4-symmetric rules and count all lit pixels.',
    algorithmSummary:
      'Exploit the 3-step super-block decomposition (3x3 -> 4x4 -> 6x6 -> nine independent 3x3 blocks) across 6 macro-steps over canonical 3x3 bitmask multiplicities, avoiding materializing 4.78M pixels.',
    complexity: 'O(N_rules + B) time and O(B) space across distinct 3x3 block masks (<= 512)',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '2066715',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
