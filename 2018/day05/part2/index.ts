import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_PART2_ANSWER, EXAMPLE_POLYMER_INPUT } from '../shared';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 5,
    part: 2,
    title: 'Alchemical Reduction',
    puzzleUrl: 'https://adventofcode.com/2018/day/5#part2',
    summary:
      'Find which single unit type (both polarities) to strip from the polymer before fully reacting it to yield the shortest possible resulting polymer length.',
    algorithmSummary:
      'Zero-churn reuse of 2018/day05/shared binding OPTIMIZE_POLYMER_POLICY: exploits confluence by reacting the polymer once via O(N) Uint8Array XOR-32 stack reduction, then testing all 26 unit removals on the reduced chain.',
    complexity: 'O(N + 26 * R) time and O(N) space for raw length N and reacted length R',
  },
  exampleInput: EXAMPLE_POLYMER_INPUT,
  exampleAnswer: EXAMPLE_PART2_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
