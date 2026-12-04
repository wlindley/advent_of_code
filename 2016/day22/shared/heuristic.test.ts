import { describe, expect, it } from 'vitest';
import { DIRS_4 } from '../../../shared/core/grid';
import { slidingTileHeuristic } from './goalTransfer';

describe('slidingTileHeuristic', () => {
  it('computes exact obstacle-free step counts on corner and interior configurations', () => {
    expect(slidingTileHeuristic(0, 0, 2, 2)).toBe(0);
    expect(slidingTileHeuristic(1, 0, 0, 0)).toBe(1);
    expect(slidingTileHeuristic(2, 0, 1, 1)).toBe(7);
    expect(slidingTileHeuristic(0, 1, 0, 0)).toBe(1);
    expect(slidingTileHeuristic(1, 1, 2, 1)).toBe(6);
    expect(slidingTileHeuristic(1, 2, 2, 2)).toBe(9);
  });

  it('satisfies consistency h(u) <= 1 + h(v) across all single moves on a 6x6 grid', () => {
    const size = 6;
    for (let gy = 0; gy < size; gy += 1) {
      for (let gx = 0; gx < size; gx += 1) {
        for (let ey = 0; ey < size; ey += 1) {
          for (let ex = 0; ex < size; ex += 1) {
            if (gx === ex && gy === ey) continue;
            const hu = slidingTileHeuristic(gx, gy, ex, ey);
            if (gx === 0 && gy === 0) expect(hu).toBe(0);
            for (const [dy, dx] of DIRS_4) {
              const nx = ex + dx;
              const ny = ey + dy;
              if (nx < 0 || nx >= size || ny < 0 || ny >= size) continue;
              const ngX = nx === gx && ny === gy ? ex : gx;
              const ngY = nx === gx && ny === gy ? ey : gy;
              expect(hu).toBeLessThanOrEqual(1 + slidingTileHeuristic(ngX, ngY, nx, ny));
            }
          }
        }
      }
    }
  });
});
