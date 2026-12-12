import { SIDE_DC, SIDE_DR, type PortalDistances } from './types';

function bfsFromCell(grid: readonly string[], startRow: number, startCol: number): Int32Array {
  const n = grid.length;
  const dist = new Int32Array(n * n).fill(-1);
  const queue = new Int32Array(n * n);
  let head = 0;
  let tail = 0;
  const startIdx = startRow * n + startCol;
  dist[startIdx] = 0;
  queue[tail++] = startIdx;

  while (head < tail) {
    const idx = queue[head++]!;
    const d = dist[idx]!;
    const r = Math.floor(idx / n);
    const c = idx % n;
    for (let dir = 0; dir < 4; dir += 1) {
      const nr = r + SIDE_DR[dir]!;
      const nc = c + SIDE_DC[dir]!;
      if (nr < 0 || nr >= n || nc < 0 || nc >= n) continue;
      if (grid[nr]![nc] !== '.') continue;
      const nIdx = nr * n + nc;
      if (dist[nIdx] !== -1) continue;
      dist[nIdx] = d + 1;
      queue[tail++] = nIdx;
    }
  }
  return dist;
}

/** Computes the exact 4x4 shortest doorway distance matrix for a mundane room via BFS. */
export function computeMundanePortals(
  grid: readonly string[],
  doorCol: number,
  doorRow: number,
): PortalDistances {
  const m = grid.length;
  const doorRows = [0, m - 1, doorRow, doorRow];
  const doorCols = [doorCol, doorCol, 0, m - 1];
  const bfsTables = [
    bfsFromCell(grid, doorRows[0]!, doorCols[0]!),
    bfsFromCell(grid, doorRows[1]!, doorCols[1]!),
    bfsFromCell(grid, doorRows[2]!, doorCols[2]!),
  ];

  const matrix = new Array<bigint | null>(16).fill(null);
  for (let a = 0; a < 4; a += 1) {
    matrix[a * 4 + a] = 0n;
    for (let b = a + 1; b < 4; b += 1) {
      const d = bfsTables[a]![doorRows[b]! * m + doorCols[b]!]!;
      if (d >= 0) {
        const value = BigInt(d);
        matrix[a * 4 + b] = value;
        matrix[b * 4 + a] = value;
      }
    }
  }
  return Object.freeze(matrix);
}
