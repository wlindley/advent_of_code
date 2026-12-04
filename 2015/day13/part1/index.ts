import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 13,
    part: 1,
    title: 'Knights of the Dinner Table',
    puzzleUrl: 'https://adventofcode.com/2015/day/13',
    summary:
      'Find a circular seating arrangement for all invited guests that maximizes total mutual neighbor happiness.',
    algorithmSummary:
      'Parse directed neighbor rules into an immutable SeatingGraph, compute mutual pair weights, and solve the exact maximum closed Hamiltonian cycle with Held-Karp bitmask DP.',
    complexity: 'O(N^2 * 2^N) time, O(N * 2^N) space, O(min(N + 1, 500)) trace frames',
  },
  exampleInput: [
    'Alice would gain 54 happiness units by sitting next to Bob.',
    'Alice would lose 79 happiness units by sitting next to Carol.',
    'Alice would lose 2 happiness units by sitting next to David.',
    'Bob would gain 83 happiness units by sitting next to Alice.',
    'Bob would lose 7 happiness units by sitting next to Carol.',
    'Bob would lose 63 happiness units by sitting next to David.',
    'Carol would lose 62 happiness units by sitting next to Alice.',
    'Carol would gain 60 happiness units by sitting next to Bob.',
    'Carol would gain 55 happiness units by sitting next to David.',
    'David would gain 46 happiness units by sitting next to Alice.',
    'David would lose 7 happiness units by sitting next to Bob.',
    'David would gain 41 happiness units by sitting next to Carol.',
  ].join('\n'),
  exampleAnswer: '330',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
