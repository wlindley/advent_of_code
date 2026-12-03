import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = ['0: 3', '1: 2', '4: 4', '6: 4'].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 13,
    part: 2,
    title: 'Packet Scanners',
    puzzleUrl: 'https://adventofcode.com/2017/day/13#part2',
    summary:
      'Find the fewest picoseconds to delay entering the firewall so the packet passes through every scanner layer without ever being caught (including at depth 0).',
    algorithmSummary:
      'Sort layers by ascending scanner period so fast-failing low periods prune early, then scan non-negative integer delays d until (d + depth) % period !== 0 holds for every layer.',
    complexity: 'O(D * L_eff) time where D is the minimum safe delay and L_eff is the small average number of layers checked before rejection, O(L) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '10',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
