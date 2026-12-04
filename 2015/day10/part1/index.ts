import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 10,
    part: 1,
    title: 'Elves Look, Elves Say',
    puzzleUrl: 'https://adventofcode.com/2015/day/10',
    summary:
      'Iteratively run-length-encode a decimal digit seed 40 times and report the resulting sequence length.',
    algorithmSummary:
      'Encode digits as compact Uint8Array bytes and scan consecutive runs in a single linear pass per round into a pre-sized output buffer.',
    complexity: 'O(N_total) time across rounds (~O(λ^40 * L0)), O(L_final) space',
  },
  exampleInput: '1',
  exampleAnswer: '82350',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
