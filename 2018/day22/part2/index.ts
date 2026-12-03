import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = 'depth: 510\ntarget: 10,10';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 22,
    part: 2,
    title: 'Mode Maze',
    puzzleUrl: 'https://adventofcode.com/2018/day/22#part2',
    summary:
      'Find the fewest minutes required to travel from (0, 0) with the torch to the target with the torch, switching between valid tools (+7 min) across rocky, wet, and narrow terrain.',
    algorithmSummary:
      'Reuses ModeMazeSolver with FASTEST_RESCUE_POLICY: A* over (x, y, tool) states using shared/core MinHeap, admissible Manhattan+tool heuristic, and O(1) complement-tool switching.',
    complexity: 'O(E log V) A* search over padded (W * H * 3) tool-state graph',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '45',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
