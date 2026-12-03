import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_MONAD_INPUT, EXAMPLE_PART1_ANSWER } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2021,
    day: 24,
    part: 1,
    title: 'Arithmetic Logic Unit',
    puzzleUrl: 'https://adventofcode.com/2021/day/24',
    summary:
      'Find the largest 14-digit model number (digits 1-9) accepted by the 252-instruction MONAD ALU program with final register z = 0.',
    algorithmSummary:
      'Decompose MONAD into 14 18-instruction blocks, pair PUSH (div z 1) and POP (div z 26) blocks via LIFO base-26 stack constraints, maximize each pair under MAX_MODEL_POLICY, and verify z = 0 with a real ALU execution.',
    complexity: 'O(N) structural analysis and ALU verification over 14 blocks (252 instructions)',
  },
  exampleInput: EXAMPLE_MONAD_INPUT,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
