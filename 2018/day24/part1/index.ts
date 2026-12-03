import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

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
    part: 1,
    title: 'Immune System Simulator 20XX',
    puzzleUrl: 'https://adventofcode.com/2018/day/24',
    summary:
      'Simulate turn-based target selection and initiative-ordered combat between Immune System and Infection groups and count surviving units.',
    algorithmSummary:
      'Sort living groups by effective power then initiative for greedy target selection, execute attacks in initiative order using live unit counts, and halt on victory or zero-kill stalemate.',
    complexity: 'O(R * G^2) time, O(G) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '5216',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
