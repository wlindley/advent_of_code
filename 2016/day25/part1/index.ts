import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 25,
    part: 1,
    title: 'Clock Signal',
    puzzleUrl: 'https://adventofcode.com/2016/day/25',
    summary:
      'Find the lowest positive initial integer for register a that causes the Assembunny antenna program to emit an infinite alternating 0, 1, 0, 1, ... clock signal.',
    algorithmSummary:
      'Parses Assembunny instructions via 2016/shared/assembunny and searches a = 1..10000 with peephole acceleration, proving an infinite alternating signal when the full VM state (ip, a, b, c, d, expectedBit) repeats.',
    complexity: 'O(A * S) VM steps bounded by cycle detection on first state repetition',
  },
  exampleInput: [
    'cpy a d',
    'cpy 6 c',
    'inc d',
    'dec c',
    'jnz c -2',
    'cpy d a',
    'cpy a b',
    'cpy 0 a',
    'cpy 2 c',
    'jnz b 2',
    'jnz 1 6',
    'dec b',
    'dec c',
    'jnz c -4',
    'inc a',
    'jnz 1 -7',
    'dec c',
    'jnz c 3',
    'out 1',
    'jnz 1 2',
    'out 0',
    'jnz a -15',
    'jnz 1 -17',
  ].join('\n'),
  exampleAnswer: '4',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
