import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'Disc #1 has 5 positions; at time=0, it is at position 4.',
  'Disc #2 has 2 positions; at time=0, it is at position 1.',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 15,
    part: 1,
    title: 'Timing is Everything',
    puzzleUrl: 'https://adventofcode.com/2016/day/15',
    summary:
      'Find the earliest integer button-press time when a falling capsule passes through slot 0 of every rotating disc.',
    algorithmSummary:
      'Converts each disc into t ≡ -(id + startPosition) (mod positions) and solves the system in O(N log M) via generalized Chinese Remainder Theorem (solveCongruences) using KineticSculptureSolver(STANDARD_SCULPTURE_POLICY).',
    complexity: 'O(N log M) BigInt generalized CRT across N discs with combined modulus M',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '5',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
