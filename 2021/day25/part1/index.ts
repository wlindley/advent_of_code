import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_PART1_ANSWER, EXAMPLE_SEAFLOOR_INPUT } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2021,
    day: 25,
    part: 1,
    title: 'Sea Cucumber',
    puzzleUrl: 'https://adventofcode.com/2021/day/25',
    summary:
      'Simulate east-facing and south-facing sea cucumber herds on a toroidal grid until a step produces zero movement.',
    algorithmSummary:
      'Double-buffered flat Uint8Array toroidal sweep with precomputed modular wrap tables executing simultaneous east moves followed by simultaneous south moves.',
    complexity: 'O(S * W * H) time and O(W * H) space for S steps on a W × H grid',
  },
  exampleInput: EXAMPLE_SEAFLOOR_INPUT,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
