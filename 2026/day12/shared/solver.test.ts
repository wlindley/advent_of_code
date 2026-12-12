import { describe, expect, it } from 'vitest';
import {
  PART1_WORKSHOP_POLICY,
  SIDE_E,
  SIDE_N,
  SIDE_S,
  SIDE_W,
  WorkshopSolver,
  parseWorkshopBlueprint,
  type WorkshopBlueprint,
} from './index';

const EXAMPLE_INPUT = [
  'Room "T":', '', '92tt9', '2929t', 'TTt2T', 'ttt29', '99t9t', '', '##.##', '##..#', '..#..', '#...#', '##.##', '', '',
  'Room "t":', '', 't9tt9', '9t2tt', 't9t9t', 'tt22t', '9tt29', '', '##.##', '##..#', '..#..', '#..##', '##.##', '', '',
  'Room "9":', '', '92229', 'ttt9t', 't2ttt', 't9t29', '9tt9t', '', '##.##', '###.#', '..#..', '#.###', '##.##', '', '',
  'Room "2":', '', '92299', '222t2', '222t2', '9t222', '29229', '', '##.##', '#..##', '..#..', '##..#', '##.##',
].join('\n');

function expandExplicitCells(bp: WorkshopBlueprint, expansions: number): string[] {
  let grid = [...bp.rooms.T!.recursiveGrid];
  const n = bp.recursiveSize;
  for (let step = 0; step < expansions; step += 1) {
    const nextSize = grid.length * n;
    const nextRows: string[] = [];
    for (let r = 0; r < nextSize; r += 1) {
      const gr = Math.floor(r / n);
      const sr = r % n;
      let line = '';
      for (let c = 0; c < grid.length; c += 1) {
        line += bp.rooms[grid[gr]![c]!]!.recursiveGrid[sr]!;
      }
      nextRows.push(line);
    }
    grid = nextRows;
  }
  const m = bp.mundaneSize;
  const cells: string[] = [];
  for (let r = 0; r < grid.length * m; r += 1) {
    const gr = Math.floor(r / m);
    const sr = r % m;
    let line = '';
    for (let c = 0; c < grid.length; c += 1) {
      line += bp.rooms[grid[gr]![c]!]!.mundaneGrid[sr]!;
    }
    cells.push(line);
  }
  return cells;
}

function explicitLeftToRightBfs(cells: readonly string[]): bigint {
  const h = cells.length;
  const dist = new Int32Array(h * h).fill(-1);
  const queue = new Int32Array(h * h);
  let head = 0;
  let tail = 0;
  for (let r = 0; r < h; r += 1) {
    if (cells[r]![0] === '.') {
      const idx = r * h;
      dist[idx] = 0;
      queue[tail++] = idx;
    }
  }
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]] as const;
  while (head < tail) {
    const cur = queue[head++]!;
    const r = Math.floor(cur / h);
    const c = cur % h;
    const d = dist[cur]!;
    if (c === h - 1) return BigInt(d);
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < h && nc >= 0 && nc < h && cells[nr]![nc] === '.') {
        const nIdx = nr * h + nc;
        if (dist[nIdx] === -1) {
          dist[nIdx] = d + 1;
          queue[tail++] = nIdx;
        }
      }
    }
  }
  throw new Error('Explicit BFS could not reach rightmost column');
}

describe('WorkshopSolver', () => {
  it('matches explicit grid BFS oracle for expansions 0, 1, and 2', () => {
    const bp = parseWorkshopBlueprint(EXAMPLE_INPUT);
    for (const expansions of [0, 1, 2]) {
      const solver = new WorkshopSolver({
        rootRoom: 'T',
        expansions,
        entrySide: SIDE_W,
        exitSide: SIDE_E,
      });
      const expected = explicitLeftToRightBfs(expandExplicitCells(bp, expansions));
      expect(solver.solve(bp)).toBe(expected);
    }
  });

  it('solves the official 8-expansion example to 19472200 and emits consistent traces', () => {
    const solver = new WorkshopSolver(PART1_WORKSHOP_POLICY);
    const bp = solver.parse(EXAMPLE_INPUT);
    expect(solver.solve(bp)).toBe(19472200n);

    const allFrames = solver.trace(bp);
    expect(allFrames).toHaveLength(9);
    expect(allFrames[0]!.distance).toBe(40n);
    expect(allFrames[8]!.distance).toBe(19472200n);
    expect(allFrames[8]!.mapDimension).toBe(9765625n);
    for (const frame of allFrames) {
      const sum =
        frame.pathSegments.reduce((acc, s) => acc + s.cost, 0n) +
        BigInt(frame.pathSegments.length - 1);
      expect(sum).toBe(frame.distance);
    }

    const capped = solver.trace(bp, { maxSteps: 3 });
    expect(capped).toHaveLength(3);
    expect(capped.map((f) => f.expansion)).toEqual([0, 4, 8]);
  });

  it('validates policy configuration and unreachable targets', () => {
    expect(
      () => new WorkshopSolver({ rootRoom: 'T', expansions: -1, entrySide: SIDE_W, exitSide: SIDE_E }),
    ).toThrow(/expansions/);

    const bp = parseWorkshopBlueprint(EXAMPLE_INPUT);
    const missingRoot = new WorkshopSolver({
      rootRoom: 'X',
      expansions: 0,
      entrySide: SIDE_W,
      exitSide: SIDE_E,
    });
    expect(() => missingRoot.solve(bp)).toThrow(/Root room "X"/);
    expect(() => missingRoot.trace(bp)).toThrow(/Root room "X"/);

    const unreachable = new WorkshopSolver({
      rootRoom: 'T',
      expansions: 0,
      entrySide: SIDE_N,
      exitSide: SIDE_S,
    });
    expect(() => unreachable.solve(bp)).toThrow(/unreachable/i);
    expect(() => unreachable.trace(bp)).toThrow(/unreachable/i);
  });
});
