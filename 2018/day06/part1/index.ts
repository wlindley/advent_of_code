import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_COORDS_INPUT, EXAMPLE_PART1_ANSWER } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 6,
    part: 1,
    title: 'Chronal Coordinates',
    puzzleUrl: 'https://adventofcode.com/2018/day/6',
    summary:
      'Find the largest finite Manhattan Voronoi area among a set of integer 2D coordinates.',
    algorithmSummary:
      'Compute Manhattan nearest-owner assignments across the bounding box, discard owners touching any boundary edge as infinite, and select the maximum finite cell count.',
    complexity: 'O(N * W * H) time and O(W * H) space for N coordinates over a W x H bounding box',
  },
  exampleInput: EXAMPLE_COORDS_INPUT,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
