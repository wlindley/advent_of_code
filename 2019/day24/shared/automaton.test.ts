import { describe, expect, it } from 'vitest';
import {
  CENTER_MASK,
  DEFAULT_MAX_TRACE_STEPS,
  ErisGrid,
  EXAMPLE_ERIS_INPUT,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_10MIN_BUGS,
  FLAT_REPEAT_POLICY,
  PART2_MINUTES,
  PlanetOfDiscordSolver,
  RECURSIVE_200_POLICY,
  createRecursivePolicy,
  findFirstRepeatedMask,
  parseErisGrid,
  popcount25,
  runRecursiveSimulation,
  stepFlatMask,
  stepRecursiveLevel,
} from './index';

function lcgNext(state: number): number {
  return (Math.imul(state, 1664525) + 1013904223) >>> 0;
}

function toMatrix(mask: number): boolean[][] {
  return Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, c) => (mask & (1 << (r * 5 + c))) !== 0));
}

function fromMatrix(grid: boolean[][]): number {
  let mask = 0;
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 5; c += 1) if (grid[r]![c]) mask |= 1 << (r * 5 + c);
  }
  return mask;
}

const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]] as const;

function oracleStepFlat(mask: number): number {
  const g = toMatrix(mask);
  const next = Array.from({ length: 5 }, () => Array<boolean>(5).fill(false));
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      let adj = 0;
      for (const [dr, dc] of DIRS) {
        if (g[r + dr]?.[c + dc]) adj += 1;
      }
      next[r]![c] = g[r]![c] ? adj === 1 : adj === 1 || adj === 2;
    }
  }
  return fromMatrix(next);
}

function oracleRecNeighbors(d: number, r: number, c: number): Array<[number, number, number]> {
  const out: Array<[number, number, number]> = [];
  for (const [dr, dc] of DIRS) {
    const [nr, nc] = [r + dr, c + dc];
    if (nr < 0) out.push([d - 1, 1, 2]);
    else if (nr > 4) out.push([d - 1, 3, 2]);
    else if (nc < 0) out.push([d - 1, 2, 1]);
    else if (nc > 4) out.push([d - 1, 2, 3]);
    else if (nr === 2 && nc === 2) {
      for (let k = 0; k < 5; k += 1) {
        out.push(r === 1 ? [d + 1, 0, k] : r === 3 ? [d + 1, 4, k] : c === 1 ? [d + 1, k, 0] : [d + 1, k, 4]);
      }
    } else out.push([d, nr, nc]);
  }
  return out;
}

function oracleRecursiveBugs(initialMask: number, minutes: number): number {
  let levels = new Map<number, boolean[][]>([[0, toMatrix(initialMask & ~CENTER_MASK)]]);
  for (let m = 0; m < minutes; m += 1) {
    const next = new Map<number, boolean[][]>();
    for (let d = -m - 1; d <= m + 1; d += 1) {
      const mat = Array.from({ length: 5 }, () => Array<boolean>(5).fill(false));
      let hasBug = false;
      for (let r = 0; r < 5; r += 1) {
        for (let c = 0; c < 5; c += 1) {
          if (r === 2 && c === 2) continue;
          let adj = 0;
          for (const [nd, nr, nc] of oracleRecNeighbors(d, r, c)) {
            if (levels.get(nd)?.[nr]?.[nc]) adj += 1;
          }
          const alive = levels.get(d)?.[r]?.[c] ?? false;
          const bug = alive ? adj === 1 : adj === 1 || adj === 2;
          mat[r]![c] = bug;
          if (bug) hasBug = true;
        }
      }
      if (hasBug || d === 0) next.set(d, mat);
    }
    levels = next;
  }
  let total = 0;
  for (const mat of levels.values()) total += popcount25(fromMatrix(mat));
  return total;
}

describe('2019 Day 24 Eris automaton', () => {
  it('parses grids, exposes value object properties, and rejects invalid inputs', () => {
    const grid = parseErisGrid(`\r\n${EXAMPLE_ERIS_INPUT}\r\n`);
    expect(grid.bugCount).toBe(8);
    expect(grid.hasBugAt(0, 4)).toBe(true);
    expect(grid.hasBugAt(0, 0)).toBe(false);
    expect(grid.toLines()).toEqual(EXAMPLE_ERIS_INPUT.split('\n'));

    expect(() => parseErisGrid('   \n  ')).toThrow();
    expect(() => parseErisGrid('.....\n.....\n.....\n.....')).toThrow();
    expect(() => parseErisGrid('.....\n....\n.....\n.....\n.....')).toThrow();
    expect(() => parseErisGrid('.....\n..X..\n.....\n.....\n.....')).toThrow();

    expect(() => new ErisGrid(-1)).toThrow(RangeError);
    expect(() => new ErisGrid(1.5)).toThrow(RangeError);
    expect(() => new ErisGrid(1 << 25)).toThrow(RangeError);
    expect(() => grid.hasBugAt(-1, 0)).toThrow(RangeError);
    expect(() => grid.hasBugAt(0, 5)).toThrow(RangeError);
    expect(() => grid.hasBugAt(1.5, 0)).toThrow(RangeError);
  });

  it('matches official Part 1 minutes 0..4 and finds first repeated layout 2129920', () => {
    const m0 = parseErisGrid(EXAMPLE_ERIS_INPUT).mask;
    const m1 = stepFlatMask(m0);
    const m2 = stepFlatMask(m1);
    const m3 = stepFlatMask(m2);
    const m4 = stepFlatMask(m3);

    expect(new ErisGrid(m1).toLines()).toEqual(['#..#.', '####.', '###.#', '##.##', '.##..']);
    expect(new ErisGrid(m2).toLines()).toEqual(['#####', '....#', '....#', '...#.', '#.###']);
    expect(new ErisGrid(m3).toLines()).toEqual(['#....', '####.', '...##', '#.##.', '.##.#']);
    expect(new ErisGrid(m4).toLines()).toEqual(['####.', '....#', '##..#', '.....', '##...']);

    const repeated = findFirstRepeatedMask(m0);
    expect(String(repeated.biodiversity)).toBe(EXAMPLE_PART1_ANSWER);
    expect(repeated.history[repeated.history.length - 1]).toBe(2129920);

    expect(findFirstRepeatedMask(0)).toEqual({ biodiversity: 0, history: [0, 0] });
  });

  it('matches 2D differential oracle for flat and recursive stepping across seeded grids', () => {
    let seed = 201924;
    for (let i = 0; i < 8; i += 1) {
      seed = lcgNext(seed);
      const mask = seed & ((1 << 25) - 1);
      expect(stepFlatMask(mask)).toBe(oracleStepFlat(mask));
      const p6 = createRecursivePolicy(6);
      expect(p6.solve(new ErisGrid(mask))).toBe(oracleRecursiveBugs(mask, 6));
    }
    expect(stepRecursiveLevel(CENTER_MASK, 0, 0) & CENTER_MASK).toBe(0);
  });

  it('solves recursive Eris grids (10 min = 99 bugs) and produces bounded traces', () => {
    const grid = parseErisGrid(EXAMPLE_ERIS_INPUT);
    const p10 = createRecursivePolicy(10);
    expect(p10.solve(grid)).toBe(EXAMPLE_PART2_10MIN_BUGS);
    expect(p10.solve(new ErisGrid(grid.mask | CENTER_MASK))).toBe(EXAMPLE_PART2_10MIN_BUGS);

    const recFrames = p10.trace(grid, 6);
    expect(recFrames).toHaveLength(6);
    expect(recFrames[0]?.minute).toBe(0);
    expect(recFrames[0]?.mode).toBe('recursive');
    expect(recFrames[recFrames.length - 1]?.minute).toBe(10);
    expect(recFrames[recFrames.length - 1]?.totalBugs).toBe(EXAMPLE_PART2_10MIN_BUGS);
    expect(recFrames[recFrames.length - 1]?.minDepth).toBe(-5);
    expect(recFrames[recFrames.length - 1]?.maxDepth).toBe(5);

    const p0 = createRecursivePolicy(0);
    expect(p0.solve(new ErisGrid(0))).toBe(0);
    expect(p0.trace(new ErisGrid(0), 5)[0]?.levels).toEqual([{ depth: 0, mask: 0 }]);

    const flatSolver = new PlanetOfDiscordSolver(FLAT_REPEAT_POLICY);
    const flatFrames = flatSolver.trace(grid);
    expect(flatFrames.length).toBeLessThanOrEqual(DEFAULT_MAX_TRACE_STEPS);
    expect(flatFrames[flatFrames.length - 1]?.isRepeated).toBe(true);
    expect(flatFrames[flatFrames.length - 1]?.biodiversity).toBe(2129920);
    expect(flatSolver.trace(grid, { maxSteps: 1 })).toHaveLength(1);

    expect(RECURSIVE_200_POLICY.id).toBe('recursive-200');
    expect(new PlanetOfDiscordSolver(RECURSIVE_200_POLICY).solve(new ErisGrid(0))).toBe(0);
    expect(PART2_MINUTES).toBe(200);
    expect(() => createRecursivePolicy(-1)).toThrow(RangeError);
    expect(() => createRecursivePolicy(1.5)).toThrow(RangeError);
    expect(() => runRecursiveSimulation(0, -1, null)).toThrow(RangeError);
    expect(() => runRecursiveSimulation(0, 1.5, null)).toThrow(RangeError);
    expect(() => flatSolver.trace(grid, { maxSteps: 0 })).toThrow(RangeError);
  });
});
