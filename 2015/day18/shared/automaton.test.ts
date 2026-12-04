import { describe, expect, it } from 'vitest';
import {
  countLitAfterGenerations,
  parseLightGrid,
  simulateYardLife,
  STANDARD_CORNER_POLICY,
  STUCK_CORNERS_POLICY,
} from './automaton';

const AOC_EXAMPLE = [
  '.#.#.#',
  '...##.',
  '#....#',
  '..#...',
  '#.#..#',
  '####..',
].join('\n');

describe('parseLightGrid', () => {
  it('parses a rectangular #/. grid into row-major Uint8Array', () => {
    const spec = parseLightGrid(`  ${AOC_EXAMPLE}  \n\n`);
    expect(spec.width).toBe(6);
    expect(spec.height).toBe(6);
    expect(spec.initialCells).toBeInstanceOf(Uint8Array);
    expect(spec.initialCells.length).toBe(36);
    expect(Array.from(spec.initialCells.slice(0, 6))).toEqual([0, 1, 0, 1, 0, 1]);
    expect(Array.from(spec.initialCells.slice(30, 36))).toEqual([1, 1, 1, 1, 0, 0]);
  });

  it('rejects empty input, jagged rows, and invalid characters', () => {
    expect(() => parseLightGrid('   \n  ')).toThrow(/empty/i);
    expect(() => parseLightGrid('##\n#')).toThrow(/width/i);
    expect(() => parseLightGrid('#?\n..')).toThrow(/character/i);
  });
});

describe('simulateYardLife and countLitAfterGenerations', () => {
  it('matches AoC 6x6 example for standard rules at 4 and 100 steps', () => {
    const spec = parseLightGrid(AOC_EXAMPLE);
    const trace = simulateYardLife(spec, 4, STANDARD_CORNER_POLICY, 10);
    expect(trace.map((s) => s.litCount)).toEqual([15, 11, 8, 4, 4]);
    expect(trace[0]).toMatchObject({
      stepIndex: 0,
      generation: 0,
      totalGenerations: 4,
      births: 0,
      deaths: 0,
    });
    expect(trace[1]!.births - trace[1]!.deaths).toBe(11 - 15);
    expect(trace[4]!.births).toBe(1);
    expect(trace[4]!.deaths).toBe(1);
    expect(countLitAfterGenerations(spec, 4, STANDARD_CORNER_POLICY)).toBe(4);
    expect(countLitAfterGenerations(spec, 100, STANDARD_CORNER_POLICY)).toBe(4);
  });

  it('matches AoC 6x6 example for stuck corners at 5 and 100 steps', () => {
    const spec = parseLightGrid(AOC_EXAMPLE);
    const trace = simulateYardLife(spec, 5, STUCK_CORNERS_POLICY, 10);
    expect(trace.map((s) => s.litCount)).toEqual([17, 18, 18, 18, 14, 17]);
    expect(countLitAfterGenerations(spec, 5, STUCK_CORNERS_POLICY)).toBe(17);
    expect(countLitAfterGenerations(spec, 100, STUCK_CORNERS_POLICY)).toBe(7);
  });

  it('handles generation 0, 1x1 grids, and sampled trace endpoints', () => {
    const spec6 = parseLightGrid(AOC_EXAMPLE);
    const zeroStd = simulateYardLife(spec6, 0, STANDARD_CORNER_POLICY, 10);
    expect(zeroStd).toHaveLength(1);
    expect(zeroStd[0]!.litCount).toBe(15);

    const zeroStuck = simulateYardLife(spec6, 0, STUCK_CORNERS_POLICY, 10);
    expect(zeroStuck[0]!.litCount).toBe(17);

    const oneByOne = parseLightGrid('.');
    expect(countLitAfterGenerations(oneByOne, 0, STANDARD_CORNER_POLICY)).toBe(0);
    expect(countLitAfterGenerations(oneByOne, 0, STUCK_CORNERS_POLICY)).toBe(1);
    expect(countLitAfterGenerations(oneByOne, 3, STUCK_CORNERS_POLICY)).toBe(1);

    const sampled = simulateYardLife(spec6, 10, STANDARD_CORNER_POLICY, 3);
    expect(sampled.map((s) => s.generation)).toEqual([0, 5, 10]);
    expect(sampled.map((s) => s.stepIndex)).toEqual([0, 1, 2]);

    const finalOnly = simulateYardLife(spec6, 4, STANDARD_CORNER_POLICY, 1);
    expect(finalOnly).toHaveLength(1);
    expect(finalOnly[0]!.generation).toBe(4);
    expect(finalOnly[0]!.litCount).toBe(4);
  });

  it('rejects negative or non-integer generations and invalid maxSteps', () => {
    const spec = parseLightGrid('#');
    expect(() => countLitAfterGenerations(spec, -1, STANDARD_CORNER_POLICY)).toThrow(RangeError);
    expect(() => countLitAfterGenerations(spec, 1.5, STANDARD_CORNER_POLICY)).toThrow(RangeError);
    expect(() => simulateYardLife(spec, -1, STANDARD_CORNER_POLICY, 5)).toThrow(RangeError);
    expect(() => simulateYardLife(spec, 4, STANDARD_CORNER_POLICY, 0)).toThrow(RangeError);
  });
});
