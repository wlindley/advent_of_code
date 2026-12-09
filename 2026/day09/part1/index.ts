import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  '..........',
  '.|.F..|...',
  '..|....-..',
  '...L.F-..J',
  'L...#...-.',
  '.....-...|',
  '..7#L..|..',
  '|.........',
  '..||..-.-.',
  '..........',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 9,
    part: 1,
    title: 'Peaceful Parlor',
    puzzleUrl: 'https://adventofcode.com/2026/day/9',
    summary:
      'Deduce the shapes of damaged two-way PCB traces on a grid mainboard and compute total print time in microseconds.',
    algorithmSummary:
      'O(H*W) wave-based local degree-2 edge constraint propagation (BoardConstraints + propagateLocalDegrees) in 2026/day09/shared/ resolving damaged tiles whenever two incident edges are must-connect or blocked.',
    complexity: 'O(H * W) time and space for an H x W mainboard',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '1853455',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
