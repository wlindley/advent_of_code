import { CELL_COUNT, CENTER_CELL, CENTER_MASK, GRID_SIZE } from './types';

const TOP_ROW_MASK = 0x1f;
const BOTTOM_ROW_MASK = 0x1f << 20;
const LEFT_COL_MASK = 0x0108421;
const RIGHT_COL_MASK = 0x1084210;

const INNER_PORTAL_MASKS: ReadonlyMap<number, number> = new Map([
  [7, TOP_ROW_MASK],
  [17, BOTTOM_ROW_MASK],
  [11, LEFT_COL_MASK],
  [13, RIGHT_COL_MASK],
]);

function buildFlatNeighborMasks(): readonly number[] {
  const masks: number[] = [];
  for (let i = 0; i < CELL_COUNT; i += 1) {
    const r = Math.floor(i / GRID_SIZE);
    const c = i % GRID_SIZE;
    let m = 0;
    if (r > 0) m |= 1 << ((r - 1) * GRID_SIZE + c);
    if (r + 1 < GRID_SIZE) m |= 1 << ((r + 1) * GRID_SIZE + c);
    if (c > 0) m |= 1 << (r * GRID_SIZE + c - 1);
    if (c + 1 < GRID_SIZE) m |= 1 << (r * GRID_SIZE + c + 1);
    masks.push(m);
  }
  return Object.freeze(masks);
}

function buildRecSameMasks(flat: readonly number[]): readonly number[] {
  const masks: number[] = [];
  for (let i = 0; i < CELL_COUNT; i += 1) {
    masks.push(i === CENTER_CELL ? 0 : flat[i]! & ~CENTER_MASK);
  }
  return Object.freeze(masks);
}

function buildRecOuterMasks(): readonly number[] {
  const masks: number[] = [];
  for (let i = 0; i < CELL_COUNT; i += 1) {
    if (i === CENTER_CELL) {
      masks.push(0);
      continue;
    }
    const r = Math.floor(i / GRID_SIZE);
    const c = i % GRID_SIZE;
    let m = 0;
    if (r === 0) m |= 1 << 7;
    if (r === GRID_SIZE - 1) m |= 1 << 17;
    if (c === 0) m |= 1 << 11;
    if (c === GRID_SIZE - 1) m |= 1 << 13;
    masks.push(m);
  }
  return Object.freeze(masks);
}

function buildRecInnerMasks(): readonly number[] {
  const masks: number[] = [];
  for (let i = 0; i < CELL_COUNT; i += 1) {
    masks.push(INNER_PORTAL_MASKS.get(i) ?? 0);
  }
  return Object.freeze(masks);
}

export const FLAT_NEIGHBOR_MASKS: readonly number[] = buildFlatNeighborMasks();
export const REC_SAME_MASKS: readonly number[] = buildRecSameMasks(FLAT_NEIGHBOR_MASKS);
export const REC_OUTER_MASKS: readonly number[] = buildRecOuterMasks();
export const REC_INNER_MASKS: readonly number[] = buildRecInnerMasks();
