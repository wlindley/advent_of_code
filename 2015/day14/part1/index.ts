import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 14,
    part: 1,
    title: 'Reindeer Olympics',
    puzzleUrl: 'https://adventofcode.com/2015/day/14',
    summary:
      'Compute the farthest distance traveled by any reindeer after 2503 seconds of alternating flight and rest.',
    algorithmSummary:
      'Parse each reindeer flight/rest cycle into an immutable Reindeer value object and evaluate closed-form cycle math in O(N) time for Part 1, with bounded second-by-second simulation for visualization traces.',
    complexity: 'O(N) solve time, O(1) solve space, O(min(T, 250) * N) trace',
  },
  exampleInput: [
    'Comet can fly 14 km/s for 10 seconds, but then must rest for 127 seconds.',
    'Dancer can fly 16 km/s for 11 seconds, but then must rest for 162 seconds.',
  ].join('\n'),
  exampleAnswer: '2660',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
