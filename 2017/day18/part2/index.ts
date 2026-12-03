import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = ['snd 1', 'snd 2', 'snd p', 'rcv a', 'rcv b', 'rcv c', 'rcv d'].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 18,
    part: 2,
    title: 'Duet',
    puzzleUrl: 'https://adventofcode.com/2017/day/18#part2',
    summary:
      'Run two concurrent Duet VM instances (p = 0 and p = 1) communicating over FIFO message queues and count how many values Program 1 sends before both programs terminate or deadlock.',
    algorithmSummary:
      'Simulate two BigInt-backed DuetVm instances connected by O(1) cursor-backed FIFO queues until neither instance can advance (halted or blocked on empty inbox), returning Program 1 sendCount.',
    complexity: 'O(T) time and O(P + R + Q) space for T total steps and peak queue depth Q',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
