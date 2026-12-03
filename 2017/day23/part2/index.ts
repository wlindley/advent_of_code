import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'set b 6', 'set c b', 'jnz a 2', 'jnz 1 5', 'mul b 2', 'sub b -1', 'set c b', 'sub c -12',
  'set f 1', 'set d 2', 'set e 2', 'set g d', 'mul g e', 'sub g b', 'jnz g 2', 'set f 0',
  'sub e -1', 'set g e', 'sub g b', 'jnz g -8', 'sub d -1', 'set g d', 'sub g b', 'jnz g -13',
  'jnz f 2', 'sub h -1', 'set g b', 'sub g c', 'jnz g 2', 'jnz 1 3', 'sub b -2', 'jnz 1 -23',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 23,
    part: 2,
    title: 'Coprocessor Conflagration',
    puzzleUrl: 'https://adventofcode.com/2017/day/23#part2',
    summary:
      'Disable debug mode (a = 1), accelerate the coprocessor assembly without altering semantics, and determine the final value in register h upon halting.',
    algorithmSummary:
      'Structurally detect the 16-instruction nested trial-multiplication primality loop on the real BigInt VM and collapse it to O(sqrt(b)) trial division with exact post-loop register updates.',
    complexity: 'O(N * sqrt(C)) time for N candidates up to C, O(P) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
