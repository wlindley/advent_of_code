import { MASK_TO_PIPE, PIPE_MASK, type MainboardGrid, type PipeChar, type TileChar } from '../../shared';

/** Mutable TypedArray state for O(H * W) degree-2 + premature-subloop propagation. */
export class SingleLoopState {
  readonly height: number;
  readonly width: number;
  readonly traceCellCount: number;
  private readonly hEdges: Int8Array;
  private readonly vEdges: Int8Array;
  private readonly otherEnd: Int32Array;
  private readonly chainSize: Int32Array;
  private readonly resolved: Uint8Array;
  private readonly queued: Uint8Array;
  private readonly nextQueue: number[];

  private constructor(height: number, width: number, traceCellCount: number) {
    const cellCount = height * width;
    this.height = height; this.width = width; this.traceCellCount = traceCellCount;
    this.hEdges = new Int8Array(height * (width + 1));
    this.vEdges = new Int8Array((height + 1) * width);
    this.otherEnd = new Int32Array(cellCount);
    this.chainSize = new Int32Array(cellCount);
    this.resolved = new Uint8Array(cellCount);
    this.queued = new Uint8Array(cellCount);
    this.nextQueue = [];
    for (let i = 0; i < cellCount; i += 1) { this.otherEnd[i] = i; this.chainSize[i] = 1; }
    Object.freeze(this);
  }

  static fromMainboard(board: MainboardGrid): SingleLoopState {
    const traceCount = board.cellCount - board.obstructionCount;
    if (traceCount === 0) throw new Error('Mainboard has no trace cells');
    const state = new SingleLoopState(board.height, board.width, traceCount);
    state.initBorders();
    state.initTiles(board);
    state.drainNextQueue();
    return state;
  }

  private enqueue(idx: number): void {
    if (this.resolved[idx] === 0 && this.queued[idx] === 0) {
      this.queued[idx] = 1; this.nextQueue.push(idx);
    }
  }

  private assignEdge(isH: boolean, edgeIdx: number, val: -1 | 1, u: number, w: number): void {
    const arr = isH ? this.hEdges : this.vEdges;
    const prev = arr[edgeIdx]!;
    if (prev === val) return;
    if (prev !== 0) throw new Error(`Conflicting trace constraint at edge index ${edgeIdx}`);
    arr[edgeIdx] = val;
    if (u >= 0) this.enqueue(u);
    if (w >= 0) this.enqueue(w);
    if (val === 1) this.mergeChains(u, w);
  }

  private mergeChains(u: number, w: number): void {
    const eu = this.otherEnd[u]!, ew = this.otherEnd[w]!;
    if (eu === w) return;
    const sz = this.chainSize[u]! + this.chainSize[w]!;
    this.otherEnd[eu] = ew; this.otherEnd[ew] = eu;
    this.chainSize[eu] = sz; this.chainSize[ew] = sz;
    if (sz < this.traceCellCount) this.blockSubloopChord(eu, ew);
  }

  private blockSubloopChord(eu: number, ew: number): void {
    const r1 = Math.floor(eu / this.width), c1 = eu % this.width;
    const r2 = Math.floor(ew / this.width), c2 = ew % this.width;
    if (r1 === r2 && Math.abs(c1 - c2) === 1) {
      const idx = r1 * (this.width + 1) + Math.min(c1, c2) + 1;
      if (this.hEdges[idx] === 0) this.assignEdge(true, idx, -1, eu, ew);
    } else if (c1 === c2 && Math.abs(r1 - r2) === 1) {
      const idx = (Math.min(r1, r2) + 1) * this.width + c1;
      if (this.vEdges[idx] === 0) this.assignEdge(false, idx, -1, eu, ew);
    }
  }

  private initBorders(): void {
    const hStride = this.width + 1;
    for (let r = 0; r < this.height; r += 1) {
      this.assignEdge(true, r * hStride, -1, -1, r * this.width);
      this.assignEdge(true, r * hStride + this.width, -1, r * this.width + this.width - 1, -1);
    }
    for (let c = 0; c < this.width; c += 1) {
      this.assignEdge(false, c, -1, -1, c);
      this.assignEdge(false, this.height * this.width + c, -1, (this.height - 1) * this.width + c, -1);
    }
  }

  private initTiles(board: MainboardGrid): void {
    const hStride = this.width + 1;
    for (let r = 0; r < this.height; r += 1) {
      for (let c = 0; c < this.width; c += 1) {
        const ch = board.at(r, c);
        if (ch === '.') continue;
        const idx = r * this.width + c;
        this.resolved[idx] = 1;
        const m = ch === '#' ? 0 : PIPE_MASK[ch];
        this.assignEdge(false, r * this.width + c, m & 1 ? 1 : -1, r > 0 ? idx - this.width : -1, idx);
        this.assignEdge(true, r * hStride + c + 1, m & 2 ? 1 : -1, idx, c + 1 < this.width ? idx + 1 : -1);
        this.assignEdge(false, (r + 1) * this.width + c, m & 4 ? 1 : -1, idx, r + 1 < this.height ? idx + this.width : -1);
        this.assignEdge(true, r * hStride + c, m & 8 ? 1 : -1, c > 0 ? idx - 1 : -1, idx);
      }
    }
  }

  tryResolveCell(idx: number): PipeChar | null {
    if (this.resolved[idx] === 1) return null;
    const r = Math.floor(idx / this.width), c = idx % this.width, hStride = this.width + 1;
    const nI = r * this.width + c, eI = r * hStride + c + 1, sI = (r + 1) * this.width + c, wI = r * hStride + c;
    const n = this.vEdges[nI]!, e = this.hEdges[eI]!, s = this.vEdges[sI]!, w = this.hEdges[wI]!;
    const must = (n === 1 ? 1 : 0) + (e === 1 ? 1 : 0) + (s === 1 ? 1 : 0) + (w === 1 ? 1 : 0);
    const blocked = (n === -1 ? 1 : 0) + (e === -1 ? 1 : 0) + (s === -1 ? 1 : 0) + (w === -1 ? 1 : 0);
    if (must > 2 || blocked > 2) throw new Error(`Over-constrained trace at (${r},${c})`);
    if (must < 2 && blocked < 2) return null;
    this.resolved[idx] = 1;
    const fill: -1 | 1 = must === 2 ? -1 : 1;
    if (n === 0) this.assignEdge(false, nI, fill, idx - this.width, idx);
    if (e === 0) this.assignEdge(true, eI, fill, idx, idx + 1);
    if (s === 0) this.assignEdge(false, sI, fill, idx, idx + this.width);
    if (w === 0) this.assignEdge(true, wI, fill, idx - 1, idx);
    const mask =
      (this.vEdges[nI] === 1 ? 1 : 0) | (this.hEdges[eI] === 1 ? 2 : 0) |
      (this.vEdges[sI] === 1 ? 4 : 0) | (this.hEdges[wI] === 1 ? 8 : 0);
    return MASK_TO_PIPE[mask]!;
  }

  initialUnknownIndices(): number[] {
    const out: number[] = [];
    for (let i = 0; i < this.resolved.length; i += 1) if (this.resolved[i] === 0) out.push(i);
    return out;
  }

  drainNextQueue(): number[] {
    const out = this.nextQueue.slice();
    this.nextQueue.length = 0;
    this.queued.fill(0);
    return out;
  }

  extractCompleteTiles(board: MainboardGrid): readonly TileChar[] {
    const tiles: TileChar[] = [], hStride = this.width + 1;
    for (let r = 0; r < this.height; r += 1) {
      for (let c = 0; c < this.width; c += 1) {
        if (board.at(r, c) === '#') { tiles.push('#'); continue; }
        const n = this.vEdges[r * this.width + c]!, e = this.hEdges[r * hStride + c + 1]!;
        const s = this.vEdges[(r + 1) * this.width + c]!, w = this.hEdges[r * hStride + c]!;
        if (n * e * s * w === 0) throw new Error(`Single-loop constraints leave unresolved trace at (${r},${c})`);
        const mask = (n === 1 ? 1 : 0) | (e === 1 ? 2 : 0) | (s === 1 ? 4 : 0) | (w === 1 ? 8 : 0);
        tiles.push(MASK_TO_PIPE[mask]!);
      }
    }
    return Object.freeze(tiles);
  }
}
