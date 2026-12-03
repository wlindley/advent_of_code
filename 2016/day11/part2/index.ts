import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'The first floor contains a hydrogen generator and a hydrogen-compatible microchip.',
  'The second floor contains a lithium generator.',
  'The third floor contains a lithium-compatible microchip.',
  'The fourth floor contains nothing relevant.',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 11,
    part: 2,
    title: 'Radioisotope Thermoelectric Generators',
    puzzleUrl: 'https://adventofcode.com/2016/day/11',
    summary:
      'Add the elerium and dilithium generator/microchip pairs onto floor 1 and find the minimum safe elevator steps to move all objects to floor 4.',
    algorithmSummary:
      'Applies PART2_EXPANDED_FLOOR1_POLICY and runs unpruned exact 30-bit canonical-pair BFS with concrete bisimulation lifting via RtgFacilitySolver.',
    complexity:
      'O(S * C(I, 2)) exact canonical BFS over reachable safe pair states S (<= 34,080 for P <= 7)',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '33',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
