import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 22,
    part: 1,
    title: 'Wizard Simulator 20XX',
    puzzleUrl: 'https://adventofcode.com/2015/day/22',
    summary:
      'Find the minimum total mana cost to defeat the boss using five spells with instant and multi-turn timer effects.',
    algorithmSummary:
      'Dijkstra shortest-path search over canonical combat states ordered by cumulative mana spent, verified by an independent turn-by-turn replay.',
    complexity: 'O(S log S) explored states via MinHeap, O(T) bounded trace replay',
  },
  exampleInput: 'Hit Points: 48\nDamage: 9',
  exampleAnswer: '847',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
