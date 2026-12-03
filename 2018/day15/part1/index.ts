import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  '#######',
  '#.G...#',
  '#...EG#',
  '#.#.#G#',
  '#..G#E#',
  '#.....#',
  '#######',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 15,
    part: 1,
    title: 'Beverage Bandits',
    puzzleUrl: 'https://adventofcode.com/2018/day/15',
    summary:
      'Simulate turn-based cavern combat between Elves and Goblins in reading order and compute the product of completed full rounds and remaining HP.',
    algorithmSummary:
      '1-cell wall-padded Uint8Array cavern grid with generation-stamped two-pass BFS pathfinding and reading-order tie-breaking.',
    complexity: 'O(R * U * (V + E)) across R rounds, U units, and V open cavern cells',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '27730',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
