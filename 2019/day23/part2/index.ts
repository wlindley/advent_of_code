import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_NIC_PROGRAM, EXAMPLE_PART2_ANSWER } from '../shared';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2019,
    day: 23,
    part: 2,
    title: 'Category Six',
    puzzleUrl: 'https://adventofcode.com/2019/day/23#part2',
    summary:
      'Monitor the 50-computer Intcode network with a NAT at address 255 that wakes address 0 whenever the network goes idle, and return the first Y value delivered twice in a row.',
    algorithmSummary:
      'Zero-churn reuse of 2019/day23/shared binding REPEATED_NAT_Y_POLICY: overwrites NAT memory on every packet to 255, confirms 2 consecutive empty-queue zero-packet -1 poll rounds as idle, wakes NIC 0, and halts when consecutive delivered Y values match.',
    complexity: 'O(R * N + S) time for R network rounds across N = 50 NICs and S total Intcode steps',
  },
  exampleInput: EXAMPLE_NIC_PROGRAM,
  exampleAnswer: EXAMPLE_PART2_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
