import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  '..........',
  '.|.F..|...',
  '..|....-..',
  '...L.F-..J',
  'L...#...-.',
  '.....-...|',
  '..7#L..|..',
  '|.........',
  '..||..-.-.',
  '..........',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 9,
    part: 2,
    title: 'Peaceful Parlor',
    puzzleUrl: 'https://adventofcode.com/2026/day/9#part2',
    summary:
      'Repair every remaining damaged trace on the mainboard so all traces form a single connected closed circuit, and compute total print time in microseconds.',
    algorithmSummary:
      'Zero-churn Part 2 policy (SINGLE_LOOP_POLICY in 2026/day09/part2/domain/) extending MainboardSolver and MainboardVisualizer with O(H*W) wave-based degree-2 propagation plus O(1) chain-endpoint subloop chord blocking.',
    complexity: 'O(H * W) time and space for an H x W mainboard',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '2663193',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
