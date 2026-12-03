import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 17,
    part: 1,
    title: 'Spinlock',
    puzzleUrl: 'https://adventofcode.com/2017/day/17',
    summary:
      'Step forward around a growing circular buffer 2,017 times, inserting each value after the stepped position, and report the element immediately after 2017.',
    algorithmSummary:
      'Simulate the circular buffer with modular stepping and array insertion, then read buffer[(currentPos + 1) % buffer.length] while pre-building the O(stepSize * log N) index-1 skip-ahead policy in shared/.',
    complexity: 'O(N^2) time for N=2,017 buffer insertions, O(N) space',
  },
  exampleInput: '3',
  exampleAnswer: '638',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
