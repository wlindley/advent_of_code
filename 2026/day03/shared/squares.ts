import { ForestGrid, TreeSquare } from './types';

/**
 * Collects up to `maxSquares` axis-aligned tree squares by pairing trees on each top row
 * and probing the matching bottom corners in O(1) via `ForestGrid.hasTree`.
 */
export function collectAxisAlignedSquares(
  grid: ForestGrid,
  maxSquares: number,
): readonly TreeSquare[] {
  if (maxSquares <= 0) return Object.freeze([]);
  const squares: TreeSquare[] = [];
  for (let y = 0; y < grid.height; y += 1) {
    const xs = grid.rowTreeXs[y]!;
    for (let i = 0; i < xs.length; i += 1) {
      const x1 = xs[i]!;
      for (let j = i + 1; j < xs.length; j += 1) {
        const x2 = xs[j]!;
        const bottomY = y + (x2 - x1);
        if (bottomY < grid.height && grid.hasTree(x1, bottomY) && grid.hasTree(x2, bottomY)) {
          squares.push(
            new TreeSquare([
              { x: x1, y },
              { x: x2, y },
              { x: x2, y: bottomY },
              { x: x1, y: bottomY },
            ]),
          );
          if (squares.length >= maxSquares) return Object.freeze(squares);
        }
      }
    }
  }
  return Object.freeze(squares);
}

/** Finds all axis-aligned four-tree squares in `grid`. */
export function findAxisAlignedSquares(grid: ForestGrid): readonly TreeSquare[] {
  return collectAxisAlignedSquares(grid, Number.POSITIVE_INFINITY);
}

/**
 * Counts all axis-aligned four-tree squares in `O(sum_y k_y^2)` time
 * without allocating `TreeSquare` objects.
 */
export function countAxisAlignedSquares(grid: ForestGrid): number {
  let total = 0;
  for (let y = 0; y < grid.height; y += 1) {
    const xs = grid.rowTreeXs[y]!;
    for (let i = 0; i < xs.length; i += 1) {
      const x1 = xs[i]!;
      for (let j = i + 1; j < xs.length; j += 1) {
        const x2 = xs[j]!;
        const bottomY = y + (x2 - x1);
        if (bottomY < grid.height && grid.hasTree(x1, bottomY) && grid.hasTree(x2, bottomY)) {
          total += 1;
        }
      }
    }
  }
  return total;
}

/**
 * Collects up to `maxSquares` lattice squares at any rotation by iterating canonical
 * top-most (then left-most) corner pairs `(p0, p1)` with `dx > 0, dy >= 0`.
 */
export function collectAnyRotationSquares(
  grid: ForestGrid,
  maxSquares: number,
): readonly TreeSquare[] {
  if (maxSquares <= 0) return Object.freeze([]);
  const trees = grid.trees;
  const squares: TreeSquare[] = [];
  for (let i = 0; i < trees.length; i += 1) {
    const p0 = trees[i]!;
    for (let j = i + 1; j < trees.length; j += 1) {
      const p1 = trees[j]!;
      const dx = p1.x - p0.x;
      if (dx <= 0) continue;
      const dy = p1.y - p0.y;
      const x3 = p0.x - dy;
      const y3 = p0.y + dx;
      const x2 = p1.x - dy;
      const y2 = p1.y + dx;
      if (grid.hasTree(x3, y3) && grid.hasTree(x2, y2)) {
        squares.push(new TreeSquare([p0, p1, { x: x2, y: y2 }, { x: x3, y: y3 }]));
        if (squares.length >= maxSquares) return Object.freeze(squares);
      }
    }
  }
  return Object.freeze(squares);
}

/**
 * Counts all lattice squares at any rotation in O(T^2) time without allocating square objects.
 * Each square has a unique canonical top-most (tie-broken left-most) vertex `p0` and clockwise
 * neighbor `p1` satisfying `dx = x1 - x0 > 0` and `dy = y1 - y0 >= 0`.
 */
export function countAnyRotationSquares(grid: ForestGrid): number {
  const trees = grid.trees;
  const n = trees.length;
  const xs = new Int32Array(n);
  const ys = new Int32Array(n);
  for (let i = 0; i < n; i += 1) {
    xs[i] = trees[i]!.x;
    ys[i] = trees[i]!.y;
  }
  let total = 0;
  for (let i = 0; i < n; i += 1) {
    const x0 = xs[i]!;
    const y0 = ys[i]!;
    for (let j = i + 1; j < n; j += 1) {
      const x1 = xs[j]!;
      const dx = x1 - x0;
      if (dx <= 0) continue;
      const dy = ys[j]! - y0;
      if (grid.hasTree(x0 - dy, y0 + dx) && grid.hasTree(x1 - dy, y0 + dy + dx)) {
        total += 1;
      }
    }
  }
  return total;
}
