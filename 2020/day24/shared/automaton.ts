import { assertValidHexBounds, type HexBounds, type HexCoord } from './hex';
import { HexFloorSnapshot, type TileVisualState } from './trace';

const DIFF_CODES = new Uint8Array([0, 3, 2, 1]);

function envelopeForDay(initial: HexBounds, day: number): HexBounds {
  return { minQ: initial.minQ - day, maxQ: initial.maxQ + day, minR: initial.minR - day, maxR: initial.maxR + day };
}

function assertCoordInBounds(coord: HexCoord, bounds: HexBounds): void {
  if (!Number.isInteger(coord.q) || !Number.isInteger(coord.r)) {
    throw new RangeError(`Hex coordinate must be integers, got (${coord.q}, ${coord.r})`);
  }
  if (coord.q < bounds.minQ || coord.q > bounds.maxQ || coord.r < bounds.minR || coord.r > bounds.maxR) {
    throw new RangeError(`Hex coordinate (${coord.q}, ${coord.r}) outside bounds`);
  }
}

function findTightBounds(
  cur: Uint8Array, prev: Uint8Array, initial: HexBounds, env: HexBounds, pad: number, stride: number,
): HexBounds {
  let minQ = Math.min(Math.max(0, env.minQ), env.maxQ);
  let maxQ = minQ;
  let minR = Math.min(Math.max(0, env.minR), env.maxR);
  let maxR = minR;
  for (let r = env.minR; r <= env.maxR; r += 1) {
    const rowBase = (r - initial.minR + pad) * stride - initial.minQ + pad;
    for (let q = env.minQ; q <= env.maxQ; q += 1) {
      const idx = rowBase + q;
      if (cur[idx]! === 0 && prev[idx]! === 0) continue;
      if (q < minQ) minQ = q;
      if (q > maxQ) maxQ = q;
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
    }
  }
  return { minQ, maxQ, minR, maxR };
}

function buildDiffSnapshot(
  cur: Uint8Array, prev: Uint8Array, initial: HexBounds, env: HexBounds, pad: number, stride: number,
): HexFloorSnapshot {
  const tight = findTightBounds(cur, prev, initial, env, pad, stride);
  const width = tight.maxQ - tight.minQ + 1;
  const height = tight.maxR - tight.minR + 1;
  const cells = new Uint8Array(width * height);
  for (let r = tight.minR; r <= tight.maxR; r += 1) {
    const rowBase = (r - initial.minR + pad) * stride - initial.minQ + pad;
    const dstBase = (r - tight.minR) * width - tight.minQ;
    for (let q = tight.minQ; q <= tight.maxQ; q += 1) {
      const idx = rowBase + q;
      cells[dstBase + q] = DIFF_CODES[(cur[idx]! << 1) | prev[idx]!]!;
    }
  }
  return new HexFloorSnapshot(tight, cells);
}

/** Padded ping-pong Uint8Array hex-grid cellular automaton with monotonic expanding envelope. */
export class HexFloorAutomaton {
  readonly #initialBounds: HexBounds;
  readonly #maxDays: number;
  readonly #pad: number;
  readonly #stride: number;
  readonly #diag: number;
  #cur: Uint8Array;
  #next: Uint8Array;
  #day = 0;

  constructor(initialBounds: HexBounds, maxDays: number) {
    assertValidHexBounds(initialBounds);
    if (!Number.isInteger(maxDays) || maxDays < 0) throw new RangeError(`maxDays must be >= 0, got ${maxDays}`);
    this.#initialBounds = Object.freeze({ ...initialBounds });
    this.#maxDays = maxDays;
    this.#pad = maxDays + 1;
    const initW = initialBounds.maxQ - initialBounds.minQ + 1;
    const initH = initialBounds.maxR - initialBounds.minR + 1;
    this.#stride = initW + 2 * this.#pad;
    this.#diag = this.#stride - 1;
    const totalCells = this.#stride * (initH + 2 * this.#pad);
    this.#cur = new Uint8Array(totalCells);
    this.#next = new Uint8Array(totalCells);
    Object.freeze(this);
  }

  get day(): number { return this.#day; }
  get maxDays(): number { return this.#maxDays; }

  get blackCount(): number {
    const env = envelopeForDay(this.#initialBounds, this.#day);
    let count = 0;
    for (let r = env.minR; r <= env.maxR; r += 1) {
      const rowBase = (r - this.#initialBounds.minR + this.#pad) * this.#stride - this.#initialBounds.minQ + this.#pad;
      for (let q = env.minQ; q <= env.maxQ; q += 1) count += this.#cur[rowBase + q]!;
    }
    return count;
  }

  flipTile(coord: HexCoord): void {
    if (this.#day !== 0) throw new Error('Cannot flip individual tiles after day 0');
    assertCoordInBounds(coord, this.#initialBounds);
    const idx = (coord.r - this.#initialBounds.minR + this.#pad) * this.#stride + (coord.q - this.#initialBounds.minQ + this.#pad);
    this.#cur[idx]! ^= 1;
  }

  stepDay(): void {
    if (this.#day >= this.#maxDays) throw new RangeError(`Cannot step past maxDays (${this.#maxDays})`);
    const nextDay = this.#day + 1;
    const env = envelopeForDay(this.#initialBounds, nextDay);
    const cur = this.#cur;
    const next = this.#next;
    const s = this.#stride;
    const d = this.#diag;
    for (let r = env.minR; r <= env.maxR; r += 1) {
      const rowBase = (r - this.#initialBounds.minR + this.#pad) * s - this.#initialBounds.minQ + this.#pad;
      for (let q = env.minQ; q <= env.maxQ; q += 1) {
        const idx = rowBase + q;
        const n = cur[idx + 1]! + cur[idx - 1]! + cur[idx + s]! + cur[idx - s]! + cur[idx + d]! + cur[idx - d]!;
        next[idx] = n === 2 || (n === 1 && cur[idx]! === 1) ? 1 : 0;
      }
    }
    this.#cur = next;
    this.#next = cur;
    this.#day = nextDay;
  }

  snapshotFlip(focusTile: HexCoord | null): HexFloorSnapshot {
    if (focusTile !== null) assertCoordInBounds(focusTile, this.#initialBounds);
    const b = this.#initialBounds;
    const w = b.maxQ - b.minQ + 1;
    const h = b.maxR - b.minR + 1;
    const cells = new Uint8Array(w * h);
    for (let r = b.minR; r <= b.maxR; r += 1) {
      const rowBase = (r - b.minR + this.#pad) * this.#stride - b.minQ + this.#pad;
      const dstBase = (r - b.minR) * w - b.minQ;
      for (let q = b.minQ; q <= b.maxQ; q += 1) cells[dstBase + q] = this.#cur[rowBase + q]!;
    }
    if (focusTile !== null) {
      const fIdx = (focusTile.r - b.minR) * w + (focusTile.q - b.minQ);
      cells[fIdx] = (cells[fIdx] === 1 ? 2 : 3) as TileVisualState;
    }
    return new HexFloorSnapshot(b, cells);
  }

  snapshotDay(): HexFloorSnapshot {
    const prev = this.#day === 0 ? this.#cur : this.#next;
    const env = envelopeForDay(this.#initialBounds, this.#day);
    return buildDiffSnapshot(this.#cur, prev, this.#initialBounds, env, this.#pad, this.#stride);
  }
}
