import { describe, expect, it } from 'vitest';
import { computeBoardPrintTime, parseMainboard } from './board';
import { BoardConstraints, propagateLocalDegrees } from './constraints';
import { isPipeChar, MASK_TO_PIPE, PIPE_MASK, type PipeChar, type TileChar } from './types';

const TINY_INPUT = ['F-7', '|#|', 'L-J'].join('\n');

const EX1_INPUT = ['...#..', '......', 'F...F.', 'L..7..', '......', '...#..'].join('\n');
const EX1_EXPECTED = ['F-7#F7', 'L.....', 'F..JF.', 'L..7..', 'F.....', 'L-J#LJ'].join('\n');

const EX2_INPUT = [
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

const EX2_EXPECTED = [
  'F7F-.....7',
  '|||F..|L..',
  '..||FJL-..',
  '...LJF-..J',
  'L..7#L..-7',
  'F..JF-.F7|',
  '|F7#L..|||',
  '|||F...JLJ',
  '||||..---7',
  'LJLJL----J',
].join('\n');

function initOracleEdges(board: ReturnType<typeof parseMainboard>): { h: Int8Array[]; v: Int8Array[] } {
  const H = board.height, W = board.width;
  const h = Array.from({ length: H }, () => new Int8Array(W + 1));
  const v = Array.from({ length: H + 1 }, () => new Int8Array(W));
  for (let r = 0; r < H; r += 1) { h[r]![0] = -1; h[r]![W] = -1; }
  for (let c = 0; c < W; c += 1) { v[0]![c] = -1; v[H]![c] = -1; }
  for (let r = 0; r < H; r += 1) {
    for (let c = 0; c < W; c += 1) {
      const ch = board.at(r, c);
      if (ch === '#') { v[r]![c] = h[r]![c + 1] = v[r + 1]![c] = h[r]![c] = -1; }
      else if (isPipeChar(ch)) {
        const m = PIPE_MASK[ch];
        v[r]![c] = (m & 1) ? 1 : -1; h[r]![c + 1] = (m & 2) ? 1 : -1;
        v[r + 1]![c] = (m & 4) ? 1 : -1; h[r]![c] = (m & 8) ? 1 : -1;
      }
    }
  }
  return { h, v };
}

function stepOracleCell(r: number, c: number, h: Int8Array[], v: Int8Array[]): boolean {
  const es = [v[r]![c]!, h[r]![c + 1]!, v[r + 1]![c]!, h[r]![c]!];
  const must = es.filter((x) => x === 1).length, no = es.filter((x) => x === -1).length;
  if (must + no === 4 || (must < 2 && no < 2)) return false;
  const f = must === 2 ? -1 : 1;
  if (v[r]![c] === 0) v[r]![c] = f;
  if (h[r]![c + 1] === 0) h[r]![c + 1] = f;
  if (v[r + 1]![c] === 0) v[r + 1]![c] = f;
  if (h[r]![c] === 0) h[r]![c] = f;
  return true;
}

function naiveFixedPointOracle(rawInput: string): { rows: string[]; score: bigint } {
  const board = parseMainboard(rawInput);
  const { h, v } = initOracleEdges(board);
  for (let changed = true; changed; ) {
    changed = false;
    for (let r = 0; r < board.height; r += 1) {
      for (let c = 0; c < board.width; c += 1) {
        if (board.at(r, c) !== '#' && stepOracleCell(r, c, h, v)) changed = true;
      }
    }
  }
  const tiles: TileChar[] = [], rows: string[] = [];
  for (let r = 0; r < board.height; r += 1) {
    let row = '';
    for (let c = 0; c < board.width; c += 1) {
      let ch: TileChar = board.at(r, c);
      const es = [v[r]![c]!, h[r]![c + 1]!, v[r + 1]![c]!, h[r]![c]!];
      if (ch !== '#' && es.every((x) => x !== 0)) {
        ch = MASK_TO_PIPE[(es[0] === 1 ? 1 : 0) | (es[1] === 1 ? 2 : 0) | (es[2] === 1 ? 4 : 0) | (es[3] === 1 ? 8 : 0)]!;
      }
      tiles.push(ch); row += ch;
    }
    rows.push(row);
  }
  return { rows, score: computeBoardPrintTime(tiles, board.width, board.height) };
}

function nextRand(rng: { s: number }): number {
  rng.s = (Math.imul(rng.s, 1664525) + 1013904223) >>> 0;
  return rng.s / 0x100000000;
}

function generateValidMainboard(seed: number): string {
  const rng = { s: seed >>> 0 };
  const H = 6 + (seed % 5) * 2, W = 6 + ((seed + 2) % 5) * 2;
  const active = Array.from({ length: H }, () => new Uint8Array(W));
  const h = Array.from({ length: H }, () => new Int8Array(W + 1));
  const v = Array.from({ length: H + 1 }, () => new Int8Array(W));
  for (let r = 0; r + 1 < H; r += 2) {
    for (let c = 0; c + 1 < W; c += 2) {
      if (nextRand(rng) < 0.2) continue;
      active[r]![c] = active[r]![c + 1] = active[r + 1]![c] = active[r + 1]![c + 1] = 1;
      h[r]![c + 1] = h[r + 1]![c + 1] = v[r + 1]![c] = v[r + 1]![c + 1] = 1;
    }
  }
  return Array.from({ length: H }, (_, r) =>
    Array.from({ length: W }, (__, c) => {
      if (active[r]![c] === 0) return '#';
      if (nextRand(rng) < 0.72) return '.';
      return MASK_TO_PIPE[(v[r]![c] ? 1 : 0) | (h[r]![c + 1] ? 2 : 0) | (v[r + 1]![c] ? 4 : 0) | (h[r]![c] ? 8 : 0)] as PipeChar;
    }).join(''),
  ).join('\n');
}

describe('2026 day09 shared degree-2 constraint propagation', () => {
  it('matches all three official examples to the exact tile and print time', () => {
    const tiny = propagateLocalDegrees(parseMainboard(TINY_INPUT));
    expect(Object.isFrozen(tiny)).toBe(true);
    expect(tiny.totalPrintTime).toBe(50104n);
    expect(tiny.waves).toHaveLength(0);

    const ex1 = propagateLocalDegrees(parseMainboard(EX1_INPUT));
    expect(ex1.totalPrintTime).toBe(290521n);
    expect(ex1.tiles.join('').match(/.{6}/g)?.join('\n')).toBe(EX1_EXPECTED);

    const ex2 = propagateLocalDegrees(parseMainboard(EX2_INPUT));
    expect(ex2.totalPrintTime).toBe(1853455n);
    expect(ex2.tiles.join('').match(/.{10}/g)?.join('\n')).toBe(EX2_EXPECTED);
  });

  it('matches the independent naive full-grid oracle across 25 seeded boards', () => {
    for (let seed = 1; seed <= 25; seed += 1) {
      const raw = generateValidMainboard(seed);
      const board = parseMainboard(raw);
      const actual = propagateLocalDegrees(board);
      const oracle = naiveFixedPointOracle(raw);
      const actualRows = Array.from({ length: board.height }, (_, r) =>
        actual.tiles.slice(r * board.width, (r + 1) * board.width).join(''),
      );
      expect(actualRows).toEqual(oracle.rows);
      expect(actual.totalPrintTime).toBe(oracle.score);
    }
  });

  it('rejects conflicting initial edges and over-constrained cells', () => {
    expect(() => BoardConstraints.fromMainboard(parseMainboard('|\n-'))).toThrow(/conflicting/i);
    expect(() => BoardConstraints.fromMainboard(parseMainboard('F#'))).toThrow(/conflicting/i);
    expect(() => propagateLocalDegrees(parseMainboard('#.#\n###'))).toThrow(/over-constrained/i);
    expect(() =>
      propagateLocalDegrees(parseMainboard(['....', '.F..', 'L.7.', '....'].join('\n'))),
    ).toThrow(/over-constrained/i);
  });
});
