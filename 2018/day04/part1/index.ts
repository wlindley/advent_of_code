import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_GUARD_LOG, EXAMPLE_PART1_ANSWER } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 4,
    part: 1,
    title: 'Repose Record',
    puzzleUrl: 'https://adventofcode.com/2018/day/4',
    summary:
      'Find the guard with the most total minutes asleep and multiply their ID by their most frequently asleep minute.',
    algorithmSummary:
      'Sort log records chronologically, replay guard sleep/wake state transitions into half-open intervals, accumulate 60-minute histograms per guard, and select the guard with highest total sleep and their peak minute.',
    complexity: 'O(N log N + I * M) time and O(N + G * M) space for N records, I intervals, G guards, and M = 60 minutes',
  },
  exampleInput: EXAMPLE_GUARD_LOG,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
