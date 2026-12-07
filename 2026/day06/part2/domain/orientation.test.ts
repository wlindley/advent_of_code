import { describe, expect, it } from 'vitest';
import { parseWiringManual, unfoldSquareGrid } from '../../shared';
import {
  EXAMPLE_CALIBRATION,
  PART2_ORIENTATION_POLICY,
  PUZZLE_CALIBRATION,
  createAnchoredOrientationPolicy,
  findGridIsometry,
  locateAnchoredLight,
  type GridCalibration,
} from './orientation';

const EXAMPLE_INPUT = [
  '7-8',
  '6-9,8',
  '1-4,6',
  '5-7,6,2',
  '9-2,4',
  '3-1',
  '8-3',
].join('\n');

const D4_MATRICES: readonly (readonly [bigint, bigint, bigint, bigint])[] = [
  [1n, 0n, 0n, 1n],
  [1n, 0n, 0n, -1n],
  [-1n, 0n, 0n, 1n],
  [-1n, 0n, 0n, -1n],
  [0n, 1n, 1n, 0n],
  [0n, 1n, -1n, 0n],
  [0n, -1n, 1n, 0n],
  [0n, -1n, -1n, 0n],
];

describe('2026 day06 part2 grid orientation', () => {
  it('locates light 7 at 12,22 in the official 3x3 example', () => {
    const grid = unfoldSquareGrid(parseWiringManual(EXAMPLE_INPUT));
    const result = locateAnchoredLight(grid, EXAMPLE_CALIBRATION);
    expect(result).toBe('12,22');
    expect(PART2_ORIENTATION_POLICY.evaluate(grid)).toBe('12,22');
    expect(PART2_ORIENTATION_POLICY.highlightCoords(grid).length).toBe(4);
  });

  it('recovers every one of the 8 dihedral D4 orientations with BigInt translations', () => {
    const grid = unfoldSquareGrid(parseWiringManual(EXAMPLE_INPUT));
    const p1 = grid.positionOf('1')!;
    const p2 = grid.positionOf('2')!;
    const p3 = grid.positionOf('3')!;
    const p7 = grid.positionOf('7')!;

    for (let i = 0; i < D4_MATRICES.length; i += 1) {
      const [a, b, d, e] = D4_MATRICES[i]!;
      const tx = 10_000_000_000_000_000n + BigInt(i * 17);
      const ty = -5_000_000_000_000_000n - BigInt(i * 31);
      const mapPoint = (r: number, c: number): readonly [bigint, bigint] => [
        a * BigInt(r) + b * BigInt(c) + tx,
        d * BigInt(r) + e * BigInt(c) + ty,
      ];
      const [x1, y1] = mapPoint(p1.row, p1.col);
      const [x2, y2] = mapPoint(p2.row, p2.col);
      const [x3, y3] = mapPoint(p3.row, p3.col);
      const [ex7, ey7] = mapPoint(p7.row, p7.col);

      const calibration: GridCalibration = Object.freeze({
        anchors: Object.freeze<GridCalibration['anchors']>([
          Object.freeze({ id: '1', x: x1, y: y1 }),
          Object.freeze({ id: '2', x: x2, y: y2 }),
          Object.freeze({ id: '3', x: x3, y: y3 }),
        ]),
        targetId: '7',
      });

      const isometry = findGridIsometry(grid, calibration.anchors);
      expect(Object.isFrozen(isometry)).toBe(true);
      expect(locateAnchoredLight(grid, calibration)).toBe(`${ex7},${ey7}`);
    }
  });

  it('activates PUZZLE_CALIBRATION when light 2026 is present in a synthetic grid', () => {
    const side = 41;
    const ids = Array.from({ length: side * side }, (_, i) => `k${i}`);
    // Place anchors 1 at (27,4), 2 at (9,33), 3 at (36,9) and target 2026 at (10,10)
    ids[27 * side + 4] = '1';
    ids[9 * side + 33] = '2';
    ids[36 * side + 9] = '3';
    ids[10 * side + 10] = '2026';
    const lines: string[] = [];
    for (let r = 0; r < side; r += 1) {
      for (let c = 0; c < side; c += 1) {
        const nbrs: string[] = [];
        if (c + 1 < side) nbrs.push(ids[r * side + c + 1]!);
        if (r + 1 < side) nbrs.push(ids[(r + 1) * side + c]!);
        if (nbrs.length > 0) lines.push(`${ids[r * side + c]}-${nbrs.join(',')}`);
      }
    }
    const grid = unfoldSquareGrid(parseWiringManual(lines.join('\n')));
    expect(PUZZLE_CALIBRATION.targetId).toBe('2026');
    expect(PART2_ORIENTATION_POLICY.evaluate(grid)).toBe('30,36');
    expect(PART2_ORIENTATION_POLICY.highlightCoords(grid).length).toBe(4);
  });

  it('rejects missing anchors, missing targets, impossible distances, and collinear anchors', () => {
    const grid = unfoldSquareGrid(parseWiringManual(EXAMPLE_INPUT));

    const missingAnchor: GridCalibration = {
      anchors: [
        { id: '999', x: 0n, y: 0n },
        { id: '2', x: 1n, y: 0n },
        { id: '3', x: 0n, y: 1n },
      ],
      targetId: '7',
    };
    expect(() => locateAnchoredLight(grid, missingAnchor)).toThrow(/anchor light 999/i);

    const missingTarget: GridCalibration = {
      anchors: EXAMPLE_CALIBRATION.anchors,
      targetId: '999',
    };
    expect(() => locateAnchoredLight(grid, missingTarget)).toThrow(/target light 999/i);

    const impossible: GridCalibration = {
      anchors: [
        { id: '1', x: 0n, y: 0n },
        { id: '2', x: 100n, y: 100n },
        { id: '3', x: 0n, y: 1n },
      ],
      targetId: '7',
    };
    expect(() => findGridIsometry(grid, impossible.anchors)).toThrow(/no dihedral/i);

    // 4--9--2 are collinear on row 0, admitting a reflection across that row
    const collinear: GridCalibration = {
      anchors: [
        { id: '4', x: 0n, y: 0n },
        { id: '9', x: 0n, y: 1n },
        { id: '2', x: 0n, y: 2n },
      ],
      targetId: '7',
    };
    expect(() => findGridIsometry(grid, collinear.anchors)).toThrow(/collinear/i);

    const customPolicy = createAnchoredOrientationPolicy(() => EXAMPLE_CALIBRATION);
    expect(customPolicy.evaluate(grid)).toBe('12,22');
  });
});
