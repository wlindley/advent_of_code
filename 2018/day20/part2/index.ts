import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = '^ESSWWN(E|NNENN(EESS(WNSE|)SSS|WWWSSSSE(SW|NNNE)))$';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 20,
    part: 2,
    title: 'A Regular Map',
    puzzleUrl: 'https://adventofcode.com/2018/day/20#part2',
    summary:
      'Count how many rooms in the facility have a shortest path from the starting room that passes through at least 1,000 doors.',
    algorithmSummary:
      'Reuses RegularMapSolver with DISTANT_ROOMS_1000_POLICY over the exact FIFO BFS distance field built from the branching route regex.',
    complexity: 'O(|R| + W * H) time and O(W * H) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '0',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
