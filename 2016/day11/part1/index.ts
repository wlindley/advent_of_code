import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 11,
    part: 1,
    title: 'Radioisotope Thermoelectric Generators',
    puzzleUrl: 'https://adventofcode.com/2016/day/11',
    summary:
      'Find the minimum number of elevator steps to move every RTG and microchip safely to the fourth floor.',
    algorithmSummary:
      'Parses floor notes via parseFacilitySpec and runs unpruned exact 30-bit canonical-pair BFS with concrete bisimulation lifting via RtgFacilitySolver(STANDARD_SETUP_POLICY).',
    complexity: 'O(S * C(I, 2)) exact canonical BFS over reachable safe pair states S (<= 34,080 for P <= 7)',
  },
  exampleInput: [
    'The first floor contains a hydrogen-compatible microchip and a lithium-compatible microchip.',
    'The second floor contains a hydrogen generator.',
    'The third floor contains a lithium generator.',
    'The fourth floor contains nothing relevant.',
  ].join('\n'),
  exampleAnswer: '11',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
