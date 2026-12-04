import { DIRS_4 } from '../../../shared/core/grid';
import type { DuctMap, PairwiseDistances } from './types';

function runBfsFrom(
  map: DuctMap,
  startCell: number,
  dist: Int32Array,
  parent: Int32Array,
  queue: Int32Array,
): void {
  dist.fill(-1);
  parent.fill(-1);
  dist[startCell] = 0;
  let head = 0;
  let tail = 0;
  queue[tail++] = startCell;

  while (head < tail) {
    const cell = queue[head++]!;
    const nextDist = dist[cell]! + 1;
    const row = Math.floor(cell / map.cols);
    const col = cell % map.cols;
    for (const [dr, dc] of DIRS_4) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr < 0 || nr >= map.rows || nc < 0 || nc >= map.cols) continue;
      const next = nr * map.cols + nc;
      if (map.walls[next] || dist[next] !== -1) continue;
      dist[next] = nextDist;
      parent[next] = cell;
      queue[tail++] = next;
    }
  }
}

function reconstructCellPath(
  startCell: number,
  targetCell: number,
  parent: Int32Array,
): readonly number[] {
  const reversed: number[] = [];
  let cursor = targetCell;
  while (cursor !== startCell) {
    reversed.push(cursor);
    cursor = parent[cursor]!;
  }
  reversed.push(startCell);
  reversed.reverse();
  return Object.freeze(reversed);
}

/** Computes exact shortest-path distances and cell trajectories between all ordered pairs of POIs. */
export function computePairwisePaths(map: DuctMap): PairwiseDistances {
  const k = map.pois.length;
  const totalCells = map.rows * map.cols;
  const dist = new Int32Array(totalCells);
  const parent = new Int32Array(totalCells);
  const queue = new Int32Array(totalCells);
  const distances: (readonly number[])[] = [];
  const paths: (readonly (readonly number[])[])[] = [];

  for (let i = 0; i < k; i += 1) {
    const fromPoi = map.pois[i]!;
    const startCell = fromPoi.row * map.cols + fromPoi.col;
    runBfsFrom(map, startCell, dist, parent, queue);

    const rowDist: number[] = [];
    const rowPath: (readonly number[])[] = [];
    for (let j = 0; j < k; j += 1) {
      const toPoi = map.pois[j]!;
      const targetCell = toPoi.row * map.cols + toPoi.col;
      const d = dist[targetCell]!;
      if (d === -1) {
        throw new Error(`POI '${toPoi.digit}' is unreachable from POI '${fromPoi.digit}'`);
      }
      rowDist.push(d);
      rowPath.push(reconstructCellPath(startCell, targetCell, parent));
    }
    distances.push(Object.freeze(rowDist));
    paths.push(Object.freeze(rowPath));
  }

  return Object.freeze({
    distances: Object.freeze(distances),
    paths: Object.freeze(paths),
  });
}
