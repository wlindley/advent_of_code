import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 18,
    part: 1,
    title: 'Like a Rogue',
    puzzleUrl: 'https://adventofcode.com/2016/day/18',
    summary:
      'Evolve a row of safe (.) and trap (^) floor tiles across 40 rows where each next tile becomes a trap iff its previous left and right neighbors differ, then count all safe tiles.',
    algorithmSummary:
      'Packs each row into Uint32Array words, advances rows in-place via shifted bitwise XOR (Rule 90) with cross-word carry and trailing bitmasking, and sums safe tiles using SWAR popcount32.',
    complexity: 'O(R * ceil(W / 32)) time and O(ceil(W / 32)) space for R rows of width W',
  },
  exampleInput: '.^^.^.^^^^',
  exampleAnswer: '185',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
