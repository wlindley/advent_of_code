import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_NIC_PROGRAM, EXAMPLE_PART1_ANSWER } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2019,
    day: 23,
    part: 1,
    title: 'Category Six',
    puzzleUrl: 'https://adventofcode.com/2019/day/23',
    summary:
      'Boot 50 Intcode network interface controllers (addresses 0–49), route (X, Y) packets between NIC queues, and report the Y value of the first packet addressed to NAT 255.',
    algorithmSummary:
      'Step 50 sparse Intcode VMs with O(1) CursorIoChannel queues in lockstep rounds, routing (dest, X, Y) triplets, feeding -1 when no NIC is runnable, and halting on the first packet to 255.',
    complexity: 'O(R * N + S) time for R network rounds across N = 50 NICs and S total Intcode steps',
  },
  exampleInput: EXAMPLE_NIC_PROGRAM,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
