import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = [
  'abba[mnop]qrst',
  'abcd[bddb]xyyx',
  'aaaa[qwer]tyui',
  'ioxxoj[asdfgh]zxcvbn',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 7,
    part: 1,
    title: 'Internet Protocol Version 7',
    puzzleUrl: 'https://adventofcode.com/2016/day/7',
    summary:
      'Count IPv7 addresses supporting Transport-Layer Snooping (TLS) by requiring at least one ABBA outside brackets and none inside hypernet brackets.',
    algorithmSummary:
      'Parses non-nested supernet and [hypernet] segments into frozen Ipv7Address records and evaluates TLS_PROTOCOL_POLICY via 4-character ABBA sliding-window detection.',
    complexity: 'O(N * L) time across N addresses of length L; O(N * L) parsed segment storage',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '2',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
