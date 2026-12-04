import { describe, expect, it } from 'vitest';
import {
  INITIAL_CODE,
  MODULUS,
  MULTIPLIER,
  WeatherMachineSolver,
  cantorSequenceIndex,
  computeWeatherCode,
  traceWeatherCode,
} from './manual';

const OFFICIAL_MANUAL_GRID: readonly (readonly bigint[])[] = [
  [20151125n, 18749137n, 17289845n, 30943339n, 10071777n, 33511524n],
  [31916031n, 21629792n, 16929656n, 7726640n, 15514188n, 4041754n],
  [16080970n, 8057251n, 1601130n, 7981243n, 11661866n, 16474243n],
  [24592653n, 32451966n, 21345942n, 9380097n, 10600672n, 31527494n],
  [77061n, 17552253n, 28094349n, 6899651n, 9250759n, 31663883n],
  [33071741n, 6796745n, 25397450n, 24659492n, 1534922n, 27995004n],
];

describe('cantorSequenceIndex & computeWeatherCode', () => {
  it('matches all 36 entries of the official 6x6 manual grid and key indices', () => {
    for (let r = 1; r <= 6; r += 1) {
      for (let c = 1; c <= 6; c += 1) {
        const result = computeWeatherCode({ row: r, col: c });
        expect(result.code).toBe(OFFICIAL_MANUAL_GRID[r - 1]![c - 1]!);
        expect(Object.isFrozen(result)).toBe(true);
      }
    }
    const r4c2 = computeWeatherCode({ row: 4, col: 2 });
    expect(r4c2.sequenceIndex).toBe(12n);
    expect(r4c2.diagonal).toBe(5n);
    expect(r4c2.code).toBe(32451966n);

    const r1c5 = computeWeatherCode({ row: 1, col: 5 });
    expect(r1c5.sequenceIndex).toBe(15n);
    expect(r1c5.code).toBe(10071777n);
  });

  it('matches an independent iterative multiplication oracle for the first 30 codes', () => {
    let expected = INITIAL_CODE;
    let index = 1n;
    for (let diag = 1; expected >= 0n && Number(index) <= 30; diag += 1) {
      for (let col = 1; col <= diag && Number(index) <= 30; col += 1) {
        const row = diag - col + 1;
        expect(cantorSequenceIndex(row, col)).toBe(index);
        expect(computeWeatherCode({ row, col }).code).toBe(expected);
        expected = (expected * MULTIPLIER) % MODULUS;
        index += 1n;
      }
    }
  });

  it('rejects non-positive or non-integer coordinates in cantorSequenceIndex', () => {
    expect(() => cantorSequenceIndex(0, 1)).toThrow(RangeError);
    expect(() => cantorSequenceIndex(1, 0)).toThrow(RangeError);
    expect(() => cantorSequenceIndex(1.5, 2)).toThrow(RangeError);
    expect(() => cantorSequenceIndex(2, 1.5)).toThrow(RangeError);
  });
});

describe('traceWeatherCode & WeatherMachineSolver', () => {
  it('emits a single base-case frame for (1, 1) where exponent === 0n', () => {
    const frames = traceWeatherCode({ row: 1, col: 1 }, 200);
    expect(frames).toHaveLength(1);
    expect(Object.isFrozen(frames)).toBe(true);
    expect(frames[0]?.exponentBinary).toBe('0');
    expect(frames[0]?.currentCode).toBe(INITIAL_CODE);
    expect(frames[0]?.bitValue).toBe(0);
  });

  it('traces binary exponentiation for (6, 6) and caps frames at maxSteps', () => {
    const full = traceWeatherCode({ row: 6, col: 6 }, 200);
    expect(full).toHaveLength(7); // init + 6 bits of 60 (111100)
    expect(full[0]?.bitIndex).toBe(-1);
    expect(full[full.length - 1]?.currentCode).toBe(27995004n);
    expect(full[full.length - 1]?.exponentBinary).toBe('111100');

    const capped = traceWeatherCode({ row: 6, col: 6 }, 2);
    expect(capped).toHaveLength(2);
    expect(capped[0]?.step).toBe(0);
    expect(capped[1]?.currentCode).toBe(27995004n);

    expect(() => traceWeatherCode({ row: 6, col: 6 }, 0)).toThrow(RangeError);
  });

  it('provides parse, formatAnswer, solve, and trace on WeatherMachineSolver', () => {
    const solver = new WeatherMachineSolver();
    const coord = solver.parse('Enter code at row 6, column 6.');
    expect(solver.solve(coord)).toBe('27995004');
    expect(solver.formatAnswer(computeWeatherCode(coord))).toBe('27995004');
    expect(solver.trace(coord)).toHaveLength(7);
    expect(solver.trace(coord, { maxSteps: 3 })).toHaveLength(3);
  });
});
