import { describe, expect, it } from 'vitest';
import {
  CELL_CLAY,
  CELL_FLOW,
  CELL_REST,
  CELL_SAND,
  GroundScan,
  SPRING_X,
  parseGroundScan,
  simulateReservoir,
} from './index';

function runRelaxationOracle(scan: GroundScan): Uint8Array {
  const grid = scan.buildGrid();
  const { minX, maxX, maxY, width } = scan;
  const idx = (x: number, y: number): number => y * width + (x - minX);
  const isSolid = (c: number): boolean => c === CELL_CLAY || c === CELL_REST;
  if (grid[idx(SPRING_X, 0)] === CELL_SAND) grid[idx(SPRING_X, 0)] = CELL_FLOW;

  let changed = true;
  while (changed) {
    changed = false;
    for (let y = 0; y < maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        if (grid[idx(x, y)] !== CELL_FLOW) continue;
        const below = grid[idx(x, y + 1)]!;
        if (below === CELL_SAND) {
          grid[idx(x, y + 1)] = CELL_FLOW;
          changed = true;
          continue;
        }
        if (!isSolid(below)) continue;
        if (x > minX && grid[idx(x - 1, y)] === CELL_SAND) {
          grid[idx(x - 1, y)] = CELL_FLOW;
          changed = true;
        }
        if (x < maxX && grid[idx(x + 1, y)] === CELL_SAND) {
          grid[idx(x + 1, y)] = CELL_FLOW;
          changed = true;
        }
        let lx = x;
        while (lx > minX && isSolid(grid[idx(lx, y + 1)]!) && grid[idx(lx - 1, y)] !== CELL_CLAY) lx -= 1;
        let rx = x;
        while (rx < maxX && isSolid(grid[idx(rx, y + 1)]!) && grid[idx(rx + 1, y)] !== CELL_CLAY) rx += 1;
        if (isSolid(grid[idx(lx, y + 1)]!) && grid[idx(rx, y + 1)]! && grid[idx(lx - 1, y)] === CELL_CLAY && grid[idx(rx + 1, y)] === CELL_CLAY) {
          for (let fx = lx; fx <= rx; fx += 1) {
            if (grid[idx(fx, y)] !== CELL_REST) {
              grid[idx(fx, y)] = CELL_REST;
              changed = true;
            }
          }
        }
      }
    }
  }
  return grid;
}

describe('2018 Day 17 complex basin topologies and differential oracle', () => {
  it('handles nested bowl inside a larger outer bowl', () => {
    const raw = [
      'x=497, y=4..7',
      'x=503, y=4..7',
      'y=7, x=497..503',
      'x=493, y=2..10',
      'x=507, y=2..10',
      'y=10, x=493..507',
    ].join('\n');
    const scan = parseGroundScan(raw);
    const result = simulateReservoir(scan);
    expect(result.grid).toEqual(runRelaxationOracle(scan));
    // Inner bowl settles at y=5..6 (5*2=10), outer bowl fills around & above it at y=3..9.
    expect(result.cellAt(500, 3)).toBe(CELL_REST);
    expect(result.cellAt(495, 8)).toBe(CELL_REST);
    expect(result.cellAt(492, 2)).toBe(CELL_FLOW);
    expect(result.cellAt(508, 2)).toBe(CELL_FLOW);
  });

  it('handles twin-chamber divider bowl merging above the central divider', () => {
    const raw = [
      'x=494, y=2..8',
      'x=506, y=2..8',
      'y=8, x=494..506',
      'x=500, y=5..8',
    ].join('\n');
    const scan = parseGroundScan(raw);
    const result = simulateReservoir(scan);
    expect(result.grid).toEqual(runRelaxationOracle(scan));
    // Both chambers settle below divider, and water settles above divider at y=3..4.
    expect(result.cellAt(497, 6)).toBe(CELL_REST);
    expect(result.cellAt(503, 6)).toBe(CELL_REST);
    expect(result.cellAt(500, 4)).toBe(CELL_REST);
    expect(result.cellAt(500, 3)).toBe(CELL_REST);
  });

  it('handles submerged pillar and cascading offset shelves', () => {
    const raw = [
      'y=4, x=498..502',
      'x=496, y=6..8',
      'x=504, y=6..8',
      'y=8, x=496..504',
      'y=11, x=494..498',
      'x=503, y=10..13',
      'x=508, y=10..13',
      'y=13, x=503..508',
    ].join('\n');
    const scan = parseGroundScan(raw);
    const result = simulateReservoir(scan);
    expect(result.grid).toEqual(runRelaxationOracle(scan));
    expect(result.cellAt(500, 7)).toBe(CELL_REST);
    expect(result.cellAt(505, 12)).toBe(CELL_REST);
    expect(result.cellAt(493, 11)).toBe(CELL_FLOW);
    expect(result.cellAt(499, 11)).toBe(CELL_FLOW);
  });

  it('handles a narrow vertical pocket that fills without rising past y=0', () => {
    const raw = ['x=499, y=0..3', 'x=501, y=0..3', 'y=3, x=499..501'].join('\n');
    const scan = parseGroundScan(raw);
    const result = simulateReservoir(scan);
    expect(result.grid).toEqual(runRelaxationOracle(scan));
    expect(result.settledCount).toBe(3);
    expect(result.flowingCount).toBe(0);
  });

  it('matches the relaxation oracle on asymmetric staggered funnels', () => {
    const raw = [
      'x=497, y=2..5',
      'x=502, y=3..5',
      'y=5, x=497..502',
      'x=501, y=7..9',
      'x=505, y=6..9',
      'y=9, x=501..505',
      'x=495, y=8..12',
      'x=504, y=10..12',
      'y=12, x=495..504',
    ].join('\n');
    const scan = parseGroundScan(raw);
    const result = simulateReservoir(scan);
    expect(result.grid).toEqual(runRelaxationOracle(scan));
  });
});
