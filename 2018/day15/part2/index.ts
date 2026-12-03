import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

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
    part: 2,
    title: 'Beverage Bandits',
    puzzleUrl: 'https://adventofcode.com/2018/day/15#part2',
    summary:
      'Find the lowest integer Elf attack power (at least 4) where the Elves win cavern combat with zero Elf deaths and return that battle outcome.',
    algorithmSummary:
      'Reuses BeverageBanditsSolver with FLAWLESS_ELF_POLICY running a non-monotonicity-safe linear attack power scan (4..200) with immediate early abort on any Elf death.',
    complexity: 'O(P * R * U * (V + E)) with early-abort trials up to lowest flawless power P',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '4988',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
