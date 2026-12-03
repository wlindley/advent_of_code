import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { LobbyPart1Visualizer } from './viz/LobbyPart1Visualizer';

const OFFICIAL_EXAMPLE = [
  'sesenwnenenewseeswwswswwnenewsewsw',
  'neeenesenwnwwswnenewnwwsewnenwseswesw',
  'seswneswswsenwwnwse',
  'nwnwneseeswswnenewneswwnewseswneseene',
  'swweswneswnenwsewnwneneseenw',
  'eesenwseswswnenwswnwnwsewwnwsene',
  'sewnenenenesenwsewnenwwwse',
  'wenwwweseeeweswwwnwwe',
  'wsweesenenewnwwnwsenewsenwwsesesenwne',
  'neeswseenwwswnwswswnw',
  'nenwswwsewswnenenewsenwsenwnesesenew',
  'enewnwewneswsewnwswenweswnenwsenwsw',
  'sweneswneswneneenwnewenewwneswswnese',
  'swwesenesewenwneswnwwneseswwne',
  'enesenwswwswneneswsenwnewswseenwsese',
  'wnwnesenesenenwwnenwsewesewsesesew',
  'nenewswnwewswnenesenwnesewesw',
  'eneswnwswnwsenenwnwnwwseeswneewsenese',
  'neswnwewnwnwseenwseesewsenwsweewe',
  'wseweeenwnesenwwwswnew',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2020,
    day: 24,
    part: 1,
    title: 'Lobby Layout',
    puzzleUrl: 'https://adventofcode.com/2020/day/24',
    summary:
      'Trace each prefix-free hexagonal direction sequence from the origin tile, toggle the destination tile between white and black, and count how many tiles end up black.',
    algorithmSummary:
      'Scan each line into axial (q, r) direction deltas, sum coordinates from (0, 0), and toggle parity inside a bounded Uint8Array floor grid.',
    complexity: 'O(C + W·H) time and O(W·H) space for C direction characters and bounding box W×H',
  },
  exampleInput: OFFICIAL_EXAMPLE,
  exampleAnswer: '10',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: LobbyPart1Visualizer,
};
