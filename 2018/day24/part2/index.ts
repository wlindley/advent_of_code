import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = `Immune System:
17 units each with 5390 hit points (weak to radiation, bludgeoning) with an attack that does 4507 fire damage at initiative 2
989 units each with 1274 hit points (immune to fire; weak to bludgeoning, slashing) with an attack that does 25 slashing damage at initiative 3

Infection:
801 units each with 4706 hit points (weak to radiation) with an attack that does 116 bludgeoning damage at initiative 1
4485 units each with 2961 hit points (immune to radiation; weak to fire, cold) with an attack that does 12 slashing damage at initiative 4`;

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 24,
    part: 2,
    title: 'Immune System Simulator 20XX',
    puzzleUrl: 'https://adventofcode.com/2018/day/24#part2',
    summary:
      'Find the smallest integer attack boost allowing the Immune System to defeat the Infection without stalemate, and count surviving Immune System units.',
    algorithmSummary:
      'Linear boost sweep from 1 to the exact saturation bound (immune to non-monotonic target-selection dips and zero-kill stalemates), replaying the winning battle for visualization.',
    complexity: 'O(B* * R * G^2) time, O(G) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '51',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
