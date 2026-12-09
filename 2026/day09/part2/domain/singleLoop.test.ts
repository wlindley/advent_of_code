import { describe, expect, it } from 'vitest';
import { computeBoardPrintTime, isPipeChar, MASK_TO_PIPE, parseMainboard, PIPE_MASK, type MainboardGrid, type TileChar } from '../../shared';
import { deduceSingleLoop } from './singleLoop';

const TINY = ['F-7', '|#|', 'L-J'].join('\n');
const EX1_IN = ['...#..', '......', 'F...F.', 'L..7..', '......', '...#..'].join('\n');
const EX1_OUT = ['F-7#F7', 'L7|FJ|', 'FJLJFJ', 'L7F7L7', 'FJ|L7|', 'L-J#LJ'].join('\n');
const EX2_IN = [
  '..........', '.|.F..|...', '..|....-..', '...L.F-..J', 'L...#...-.',
  '.....-...|', '..7#L..|..', '|.........', '..||..-.-.', '..........',
].join('\n');
const EX2_OUT = [
  'F7F-7F7F-7', '|||FJ||L7|', '||||FJL-J|', '|LJLJF---J', 'L--7#L---7',
  'F--JF-7F7|', '|F7#L7||||', '|||F7|LJLJ', '|||||L---7', 'LJLJL----J',
].join('\n');

function transposeAscii(raw: string): string {
  const rows = raw.split('\n');
  const map: Record<string, string> = { '|': '-', '-': '|', F: 'F', J: 'J', '7': 'L', L: '7', '.': '.', '#': '#' };
  return Array.from({ length: rows[0]!.length }, (_, c) =>
    rows.map((r) => map[r[c]!]!).join(''),
  ).join('\n');
}

function verifySingleHamiltonianLoop(board: MainboardGrid, tiles: readonly TileChar[]): void {
  const H = board.height, W = board.width, dr = [-1, 0, 1, 0], dc = [0, 1, 0, -1], opp = [2, 3, 0, 1];
  let start = -1;
  for (let i = 0; i < board.cellCount; i += 1) {
    const orig = board.cells[i]!, tile = tiles[i]!;
    if (orig === '#') { expect(tile).toBe('#'); continue; }
    expect(isPipeChar(tile)).toBe(true);
    if (orig !== '.') expect(tile).toBe(orig);
    if (start < 0) start = i;
  }
  const seen = new Uint8Array(board.cellCount);
  let cur = start, prevDir = -1, count = 0;
  do {
    expect(seen[cur]).toBe(0);
    seen[cur] = 1; count += 1;
    const m = PIPE_MASK[tiles[cur]! as keyof typeof PIPE_MASK], r = Math.floor(cur / W), c = cur % W;
    const dir = [0, 1, 2, 3].find((d) => (m & (1 << d)) !== 0 && d !== prevDir)!;
    const nr = r + dr[dir]!, nc = c + dc[dir]!;
    expect(nr >= 0 && nr < H && nc >= 0 && nc < W).toBe(true);
    const nxt = nr * W + nc;
    expect(PIPE_MASK[tiles[nxt]! as keyof typeof PIPE_MASK] & (1 << opp[dir]!)).not.toBe(0);
    cur = nxt; prevDir = opp[dir]!;
  } while (cur !== start);
  expect(count).toBe(board.cellCount - board.obstructionCount);
}

function initNaiveEdges(board: MainboardGrid): { h: Int8Array[]; v: Int8Array[] } {
  const H = board.height, W = board.width;
  const h = Array.from({ length: H }, () => new Int8Array(W + 1));
  const v = Array.from({ length: H + 1 }, () => new Int8Array(W));
  for (let r = 0; r < H; r += 1) { h[r]![0] = -1; h[r]![W] = -1; }
  for (let c = 0; c < W; c += 1) { v[0]![c] = -1; v[H]![c] = -1; }
  for (let r = 0; r < H; r += 1) for (let c = 0; c < W; c += 1) {
    const ch = board.at(r, c);
    if (ch === '#') { v[r]![c] = h[r]![c + 1] = v[r + 1]![c] = h[r]![c] = -1; }
    else if (isPipeChar(ch)) {
      const m = PIPE_MASK[ch];
      v[r]![c] = m & 1 ? 1 : -1; h[r]![c + 1] = m & 2 ? 1 : -1;
      v[r + 1]![c] = m & 4 ? 1 : -1; h[r]![c] = m & 8 ? 1 : -1;
    }
  }
  return { h, v };
}

function walkChain(start: number, W: number, h: Int8Array[], v: Int8Array[]): { end: number; len: number } {
  let cur = start, prev = -1, len = 1;
  while (true) {
    const r = Math.floor(cur / W), c = cur % W, nxt: number[] = [];
    if (v[r]![c] === 1) nxt.push((r - 1) * W + c);
    if (h[r]![c + 1] === 1) nxt.push(r * W + c + 1);
    if (v[r + 1]![c] === 1) nxt.push((r + 1) * W + c);
    if (h[r]![c] === 1) nxt.push(r * W + c - 1);
    if (nxt.length !== 2 && cur !== start) return { end: cur, len };
    const step = nxt.find((x) => x !== prev);
    if (step === undefined || step === start) return { end: cur, len };
    prev = cur; cur = step; len += 1;
  }
}

function stepNaiveGrid(board: MainboardGrid, h: Int8Array[], v: Int8Array[]): boolean {
  const H = board.height, W = board.width, N = board.cellCount - board.obstructionCount;
  let changed = false;
  for (let r = 0; r < H; r += 1) for (let c = 0; c < W; c += 1) {
    if (board.at(r, c) === '#') continue;
    const es = [v[r]![c]!, h[r]![c + 1]!, v[r + 1]![c]!, h[r]![c]!];
    const must = es.filter((x) => x === 1).length, no = es.filter((x) => x === -1).length;
    if (must + no === 4 || (must < 2 && no < 2)) continue;
    const f = must === 2 ? -1 : 1;
    if (v[r]![c] === 0) { v[r]![c] = f; changed = true; }
    if (h[r]![c + 1] === 0) { h[r]![c + 1] = f; changed = true; }
    if (v[r + 1]![c] === 0) { v[r + 1]![c] = f; changed = true; }
    if (h[r]![c] === 0) { h[r]![c] = f; changed = true; }
  }
  for (let r = 0; r < H; r += 1) for (let c = 0; c < W; c += 1) {
    const u = r * W + c;
    const degU = (v[r]![c] === 1 ? 1 : 0) + (h[r]![c + 1] === 1 ? 1 : 0) + (v[r + 1]![c] === 1 ? 1 : 0) + (h[r]![c] === 1 ? 1 : 0);
    if (degU !== 1) continue;
    const info = walkChain(u, W, h, v);
    if (info.len >= N) continue;
    const er = Math.floor(info.end / W), ec = info.end % W;
    if (er === r && ec === c + 1 && h[r]![c + 1] === 0) { h[r]![c + 1] = -1; changed = true; }
    if (er === r + 1 && ec === c && v[r + 1]![c] === 0) { v[r + 1]![c] = -1; changed = true; }
  }
  return changed;
}

function naiveSingleLoopOracle(raw: string): { rows: string[]; score: bigint } {
  const board = parseMainboard(raw);
  const { h, v } = initNaiveEdges(board);
  while (stepNaiveGrid(board, h, v)) { /* iterate until fixed point */ }
  const tiles: TileChar[] = [], rows: string[] = [];
  for (let r = 0; r < board.height; r += 1) {
    let row = '';
    for (let c = 0; c < board.width; c += 1) {
      const ch = board.at(r, c);
      const t = ch === '#' ? '#' : MASK_TO_PIPE[(v[r]![c] === 1 ? 1 : 0) | (h[r]![c + 1] === 1 ? 2 : 0) | (v[r + 1]![c] === 1 ? 4 : 0) | (h[r]![c] === 1 ? 8 : 0)]!;
      tiles.push(t); row += t;
    }
    rows.push(row);
  }
  return { rows, score: computeBoardPrintTime(tiles, board.width, board.height) };
}

describe('2026 day09 part2 single-loop constraint deduction', () => {
  it('solves Tiny, Ex1, Ex2, and transposed boards to verified single loops', () => {
    const tiny = deduceSingleLoop(parseMainboard(TINY));
    expect(tiny.totalPrintTime).toBe(50104n);
    expect(tiny.waves).toHaveLength(0);
    verifySingleHamiltonianLoop(parseMainboard(TINY), tiny.tiles);

    for (const [raw, expected] of [
      [EX1_IN, EX1_OUT], [EX2_IN, EX2_OUT],
      [transposeAscii(EX1_IN), transposeAscii(EX1_OUT)],
      [transposeAscii(EX2_IN), transposeAscii(EX2_OUT)],
    ] as const) {
      const board = parseMainboard(raw);
      const actual = deduceSingleLoop(board);
      const oracle = naiveSingleLoopOracle(raw);
      expect(actual.tiles.join('').match(new RegExp(`.{${board.width}}`, 'g'))?.join('\n')).toBe(expected);
      expect(actual.totalPrintTime).toBe(oracle.score);
      expect(actual.tiles.join('').match(new RegExp(`.{${board.width}}`, 'g'))).toEqual(oracle.rows);
      verifySingleHamiltonianLoop(board, actual.tiles);
    }
  });

  it('rejects all-wall, conflicting, over-constrained, subloop, and unresolved boards', () => {
    expect(() => deduceSingleLoop(parseMainboard('##\n##'))).toThrow(/no trace cells/i);
    expect(() => deduceSingleLoop(parseMainboard('|\n-'))).toThrow(/conflicting/i);
    expect(() => deduceSingleLoop(parseMainboard('F#'))).toThrow(/conflicting/i);
    expect(() => deduceSingleLoop(parseMainboard('F7F7\nLJLJ'))).toThrow(/conflicting/i);
    expect(() => deduceSingleLoop(parseMainboard('#.#\n###'))).toThrow(/over-constrained/i);
    expect(() => deduceSingleLoop(parseMainboard('....\n.F..\nL.7.\n....'))).toThrow(/over-constrained/i);
    expect(() => deduceSingleLoop(parseMainboard('....\n....\n....\n....'))).toThrow(/unresolved/i);
  });
});
