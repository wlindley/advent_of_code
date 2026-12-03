import { describe, expect, it } from 'vitest';
import { SummedAreaTable2D } from './summedAreaTable';

describe('SummedAreaTable2D', () => {
  it('computes exact rectangle sums across signed values and empty slices', () => {
    const grid = [
      [1, -2, 3, 4],
      [-5, 6, -7, 8],
      [9, 0, -1, 2],
    ];
    const sat = SummedAreaTable2D.fromGrid(4, 3, (x, y) => grid[y]![x]!);
    expect(Object.isFrozen(sat)).toBe(true);
    expect(sat.width).toBe(4);
    expect(sat.height).toBe(3);

    // Exhaustively verify every valid half-open rectangle [x0, x1) x [y0, y1)
    for (let y0 = 0; y0 <= 3; y0 += 1) {
      for (let y1 = y0; y1 <= 3; y1 += 1) {
        for (let x0 = 0; x0 <= 4; x0 += 1) {
          for (let x1 = x0; x1 <= 4; x1 += 1) {
            let expected = 0;
            for (let y = y0; y < y1; y += 1) {
              for (let x = x0; x < x1; x += 1) {
                expected += grid[y]![x]!;
              }
            }
            expect(sat.rectSum(x0, y0, x1, y1)).toBe(expected);
            expect(sat.rectSumUnchecked(x0, y0, x1, y1)).toBe(expected);
          }
        }
      }
    }
  });

  it('rejects invalid grid dimensions and out-of-range queries', () => {
    expect(() => SummedAreaTable2D.fromGrid(0, 3, () => 1)).toThrow(RangeError);
    expect(() => SummedAreaTable2D.fromGrid(3, 0, () => 1)).toThrow(RangeError);
    expect(() => SummedAreaTable2D.fromGrid(2.5, 3, () => 1)).toThrow(RangeError);
    expect(() => SummedAreaTable2D.fromGrid(3, -1, () => 1)).toThrow(RangeError);

    const sat = SummedAreaTable2D.fromGrid(3, 2, () => 1);
    expect(() => sat.rectSum(-1, 0, 1, 1)).toThrow(RangeError);
    expect(() => sat.rectSum(2, 0, 1, 1)).toThrow(RangeError);
    expect(() => sat.rectSum(0, 0, 4, 1)).toThrow(RangeError);
    expect(() => sat.rectSum(0.5, 0, 1, 1)).toThrow(RangeError);
    expect(() => sat.rectSum(0, 0, 1.5, 1)).toThrow(RangeError);
    expect(() => sat.rectSum(0, -1, 1, 1)).toThrow(RangeError);
    expect(() => sat.rectSum(0, 2, 1, 1)).toThrow(RangeError);
    expect(() => sat.rectSum(0, 0, 1, 3)).toThrow(RangeError);
  });
});
