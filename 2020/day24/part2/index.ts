import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { LobbyPart2Visualizer } from './viz/LobbyPart2Visualizer';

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
    part: 2,
    title: 'Lobby Layout',
    puzzleUrl: 'https://adventofcode.com/2020/day/24#part2',
    summary:
      'Evolve the initial black-and-white hexagonal lobby floor for 100 simultaneous cellular-automaton days and count how many tiles are black.',
    algorithmSummary:
      'Double-buffered padded Uint8Array 6-neighbor axial hexagonal automaton reusing 2020/day24/shared LIVING_EXHIBIT_POLICY (100 days).',
    complexity: 'O(D·(W + 2D)·(H + 2D)) time and O((W + 2D)·(H + 2D)) space for D = 100 days',
  },
  exampleInput: OFFICIAL_EXAMPLE,
  exampleAnswer: '2208',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: LobbyPart2Visualizer,
};
