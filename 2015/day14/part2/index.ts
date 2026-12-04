import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 14,
    part: 2,
    title: 'Reindeer Olympics',
    puzzleUrl: 'https://adventofcode.com/2015/day/14#part2',
    summary:
      'Award one point per second to every reindeer currently tied for the lead distance and report the highest score after 2503 seconds.',
    algorithmSummary:
      'Reuse the shared ReindeerRaceSolver bound to LEAD_POINTS_SCORING_POLICY, simulating each second in O(N * T) time with tie-inclusive lead scoring.',
    complexity: 'O(N * T) time, O(N) solve space, O(min(T, 250) * N) trace',
  },
  exampleInput: [
    'Comet can fly 14 km/s for 10 seconds, but then must rest for 127 seconds.',
    'Dancer can fly 16 km/s for 11 seconds, but then must rest for 162 seconds.',
  ].join('\n'),
  exampleAnswer: '1564',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
