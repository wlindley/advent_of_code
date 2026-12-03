import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'set b 6',
  'set c b',
  'jnz a 2',
  'jnz 1 5',
  'mul b 2',
  'sub b -1',
  'set c b',
  'sub c -12',
  'set f 1',
  'set d 2',
  'set e 2',
  'set g d',
  'mul g e',
  'sub g b',
  'jnz g 2',
  'set f 0',
  'sub e -1',
  'set g e',
  'sub g b',
  'jnz g -8',
  'sub d -1',
  'set g d',
  'sub g b',
  'jnz g -13',
  'jnz f 2',
  'sub h -1',
  'set g b',
  'sub g c',
  'jnz g 2',
  'jnz 1 3',
  'sub b -2',
  'jnz 1 -23',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 23,
    part: 1,
    title: 'Coprocessor Conflagration',
    puzzleUrl: 'https://adventofcode.com/2017/day/23',
    summary:
      'Execute experimental Coprocessor assembly in debug mode (a=0) and count how many mul instructions run before halting.',
    algorithmSummary:
      'Simulate a BigInt-backed 8-register Coprocessor VM under DEBUG_MUL_COUNT_POLICY while pre-building O(sqrt(b)) composite-loop acceleration and RELEASE_H_VALUE_POLICY in shared/.',
    complexity: 'O(T) time and O(P) space for T executed VM steps and P instructions',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '16',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
