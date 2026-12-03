import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = '^ESSWWN(E|NNENN(EESS(WNSE|)SSS|WWWSSSSE(SW|NNNE)))$';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 20,
    part: 1,
    title: 'A Regular Map',
    puzzleUrl: 'https://adventofcode.com/2018/day/20',
    summary:
      'Construct the facility room graph from a branching route regex and find the largest number of doors on any shortest path from the origin.',
    algorithmSummary:
      'Set-of-positions regex walker building a packed-coordinate door graph, compressed to a dense Uint8Array grid for exact FIFO BFS.',
    complexity: 'O(|R| + W * H) time and O(W * H) space for bounded room grid and BFS queue',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '23',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
