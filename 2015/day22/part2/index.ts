import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 22,
    part: 2,
    title: 'Wizard Simulator 20XX',
    puzzleUrl: 'https://adventofcode.com/2015/day/22#part2',
    summary:
      'Find the minimum total mana cost to defeat the boss on Hard difficulty, where the wizard loses 1 HP at the start of every player turn before effects tick.',
    algorithmSummary:
      'Zero-churn reuse of 2015/day22/shared/ binding HARD_POLICY into WizardSimulatorSolver and WizardBattleVisualizer over MinHeap Dijkstra.',
    complexity: 'O(S log S) explored states via MinHeap, O(T) bounded trace replay',
  },
  exampleInput: 'Hit Points: 51\nDamage: 9',
  exampleAnswer: '1216',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
