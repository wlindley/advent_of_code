import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_CRYOSTASIS_PROGRAM, EXAMPLE_PART1_ANSWER } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2019,
    day: 25,
    part: 1,
    title: 'Cryostasis',
    puzzleUrl: 'https://adventofcode.com/2019/day/25',
    summary:
      'Auto-explore an unknown Intcode ASCII text-adventure starship, safely collect non-hazardous items, navigate to the security checkpoint, and find the exact item subset weight to unlock the main airlock.',
    algorithmSummary:
      'DFS room mapping with isolated-VM hazard probing (catching halt, stuck, and infinite-loop traps), BFS shortest path to the checkpoint, and Binary Reflected Gray Code subset search with heavy/light monotonicity pruning.',
    complexity: 'O(R + H * S_probe + 2^K) worst-case across R rooms, H items, and K safe items',
  },
  exampleInput: EXAMPLE_CRYOSTASIS_PROGRAM,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
