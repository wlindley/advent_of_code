import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = ['aba[bab]xyz', 'xyx[xyx]xyx', 'aaa[kek]eke', 'zazbz[bzb]cdb'].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 7,
    part: 2,
    title: 'Internet Protocol Version 7',
    puzzleUrl: 'https://adventofcode.com/2016/day/7',
    summary:
      'Count IPv7 addresses supporting Super-Secret Listening (SSL) by matching any supernet ABA pattern with its reversed BAB inside a hypernet sequence.',
    algorithmSummary:
      'Parses non-nested supernet and [hypernet] segments into frozen Ipv7Address records and evaluates SSL_PROTOCOL_POLICY by indexing supernet ABAs and checking hypernet BAB windows.',
    complexity: 'O(N * L) time across N addresses of length L; O(N * L) parsed segment storage',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
