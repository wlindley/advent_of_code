import { computeBoardPrintTime, type MainboardGrid } from './board';
import {
  isPipeChar, MASK_TO_PIPE, PIPE_MASK,
  type DeducedCell, type DeductionResult, type DeductionWave,
  type EdgeState, type PipeChar, type TileChar,
} from './types';

function assignEdge(arr: Int8Array, idx: number, val: -1 | 1): void {
  const prev = arr[idx]!;
  if (prev === val) return;
  if (prev !== 0) throw new Error(`Conflicting trace constraint at edge index ${idx}`);
  arr[idx] = val;
}

/** Flat Int8Array grid edge constraint store (horizontal & vertical grid edges). */
export class BoardConstraints {
  readonly height: number;
  readonly width: number;
  private readonly hEdges: Int8Array;
  private readonly vEdges: Int8Array;

  private constructor(height: number, width: number) {
    this.height = height;
    this.width = width;
    this.hEdges = new Int8Array(height * (width + 1));
    this.vEdges = new Int8Array((height + 1) * width);
    Object.freeze(this);
  }

  static fromMainboard(board: MainboardGrid): BoardConstraints {
    const c = new BoardConstraints(board.height, board.width);
    c.initBorders();
    c.initTiles(board);
    return c;
  }

  north(r: number, c: number): EdgeState { return this.vEdges[r * this.width + c] as EdgeState; }
  east(r: number, c: number): EdgeState { return this.hEdges[r * (this.width + 1) + c + 1] as EdgeState; }
  south(r: number, c: number): EdgeState { return this.vEdges[(r + 1) * this.width + c] as EdgeState; }
  west(r: number, c: number): EdgeState { return this.hEdges[r * (this.width + 1) + c] as EdgeState; }

  private initBorders(): void {
    const hStride = this.width + 1;
    for (let r = 0; r < this.height; r += 1) {
      assignEdge(this.hEdges, r * hStride, -1);
      assignEdge(this.hEdges, r * hStride + this.width, -1);
    }
    for (let c = 0; c < this.width; c += 1) {
      assignEdge(this.vEdges, c, -1);
      assignEdge(this.vEdges, this.height * this.width + c, -1);
    }
  }

  private applyCellMask(r: number, c: number, mask: number): void {
    const hStride = this.width + 1;
    assignEdge(this.vEdges, r * this.width + c, (mask & 1) !== 0 ? 1 : -1);
    assignEdge(this.hEdges, r * hStride + c + 1, (mask & 2) !== 0 ? 1 : -1);
    assignEdge(this.vEdges, (r + 1) * this.width + c, (mask & 4) !== 0 ? 1 : -1);
    assignEdge(this.hEdges, r * hStride + c, (mask & 8) !== 0 ? 1 : -1);
  }

  private initTiles(board: MainboardGrid): void {
    for (let r = 0; r < this.height; r += 1) {
      for (let c = 0; c < this.width; c += 1) {
        const ch = board.at(r, c);
        if (ch === '#') this.applyCellMask(r, c, 0);
        else if (isPipeChar(ch)) this.applyCellMask(r, c, PIPE_MASK[ch]);
      }
    }
  }

  private fillUnknownIncident(r: number, c: number, fill: -1 | 1): void {
    const hStride = this.width + 1;
    const refs: readonly [Int8Array, number][] = [
      [this.vEdges, r * this.width + c],
      [this.hEdges, r * hStride + c + 1],
      [this.vEdges, (r + 1) * this.width + c],
      [this.hEdges, r * hStride + c],
    ];
    for (const [arr, idx] of refs) if (arr[idx] === 0) arr[idx] = fill;
  }

  tryResolveCell(r: number, c: number): PipeChar | null {
    const n = this.north(r, c), e = this.east(r, c), s = this.south(r, c), w = this.west(r, c);
    const must = (n === 1 ? 1 : 0) + (e === 1 ? 1 : 0) + (s === 1 ? 1 : 0) + (w === 1 ? 1 : 0);
    const blocked = (n === -1 ? 1 : 0) + (e === -1 ? 1 : 0) + (s === -1 ? 1 : 0) + (w === -1 ? 1 : 0);
    if (must > 2 || blocked > 2) throw new Error(`Over-constrained trace at (${r},${c})`);
    if (must < 2 && blocked < 2) return null;
    if (must + blocked < 4) this.fillUnknownIncident(r, c, must === 2 ? -1 : 1);
    const mask =
      (this.north(r, c) === 1 ? 1 : 0) | (this.east(r, c) === 1 ? 2 : 0) |
      (this.south(r, c) === 1 ? 4 : 0) | (this.west(r, c) === 1 ? 8 : 0);
    return MASK_TO_PIPE[mask]!;
  }

  extractTiles(board: MainboardGrid): readonly TileChar[] {
    const tiles: TileChar[] = [];
    for (let r = 0; r < this.height; r += 1) {
      for (let c = 0; c < this.width; c += 1) {
        if (board.at(r, c) === '#') {
          tiles.push('#');
          continue;
        }
        const n = this.north(r, c), e = this.east(r, c), s = this.south(r, c), w = this.west(r, c);
        if (n * e * s * w === 0) tiles.push('.');
        else {
          const mask = (n === 1 ? 1 : 0) | (e === 1 ? 2 : 0) | (s === 1 ? 4 : 0) | (w === 1 ? 8 : 0);
          tiles.push(MASK_TO_PIPE[mask]!);
        }
      }
    }
    return Object.freeze(tiles);
  }
}

function enqueueNeighbors(
  r: number, c: number, board: MainboardGrid,
  resolved: Uint8Array, queued: Uint8Array, nextQueue: number[],
): void {
  const dirs: readonly [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  for (const [dr, dc] of dirs) {
    const nr = r + dr, nc = c + dc;
    if (nr < 0 || nr >= board.height || nc < 0 || nc >= board.width) continue;
    const idx = nr * board.width + nc;
    if (resolved[idx] === 0 && queued[idx] === 0) {
      queued[idx] = 1;
      nextQueue.push(idx);
    }
  }
}

function runWave(
  board: MainboardGrid, constraints: BoardConstraints,
  waveQueue: readonly number[], resolved: Uint8Array,
): { deduced: DeducedCell[]; nextQueue: number[] } {
  const deduced: DeducedCell[] = [];
  const nextQueue: number[] = [];
  const queued = new Uint8Array(board.cellCount);
  for (const idx of waveQueue) {
    if (resolved[idx] === 1) continue;
    const r = Math.floor(idx / board.width);
    const c = idx % board.width;
    const pipe = constraints.tryResolveCell(r, c);
    if (pipe === null) continue;
    resolved[idx] = 1;
    deduced.push(Object.freeze({ index: idx, row: r, col: c, tile: pipe }));
    enqueueNeighbors(r, c, board, resolved, queued, nextQueue);
  }
  return { deduced, nextQueue };
}

/** Runs O(H * W) wave-based local degree-2 edge propagation to a fixed point. */
export function propagateLocalDegrees(board: MainboardGrid): DeductionResult {
  const constraints = BoardConstraints.fromMainboard(board);
  const resolved = new Uint8Array(board.cellCount);
  let waveQueue: number[] = [];
  for (let i = 0; i < board.cellCount; i += 1) {
    if (board.cells[i] === '.') waveQueue.push(i);
    else resolved[i] = 1;
  }
  const waves: DeductionWave[] = [];
  while (waveQueue.length > 0) {
    const { deduced, nextQueue } = runWave(board, constraints, waveQueue, resolved);
    if (deduced.length === 0) break;
    waves.push(Object.freeze({ waveIndex: waves.length + 1, cells: Object.freeze(deduced) }));
    waveQueue = nextQueue;
  }
  const tiles = constraints.extractTiles(board);
  return Object.freeze({
    tiles,
    waves: Object.freeze(waves),
    totalPrintTime: computeBoardPrintTime(tiles, board.width, board.height),
  });
}
