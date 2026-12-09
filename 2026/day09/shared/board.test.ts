import { describe, expect, it } from 'vitest';
import { computeBoardPrintTime, parseMainboard } from './board';
import { isPipeChar, PIPE_MASK, tilePrintTime, type TileChar } from './types';

const TINY_INPUT = ['F-7', '|#|', 'L-J'].join('\n');

const EXAMPLE1_INPUT = [
  '...#..',
  '......',
  'F...F.',
  'L..7..',
  '......',
  '...#..',
].join('\n');

describe('2026 day09 shared board & types', () => {
  it('parses valid mainboards and exposes derived counts and row views', () => {
    const tiny = parseMainboard(TINY_INPUT);
    expect(Object.isFrozen(tiny)).toBe(true);
    expect(tiny.height).toBe(3);
    expect(tiny.width).toBe(3);
    expect(tiny.cellCount).toBe(9);
    expect(tiny.obstructionCount).toBe(1);
    expect(tiny.initialKnownCount).toBe(8);
    expect(tiny.at(1, 1)).toBe('#');
    expect(tiny.at(0, 2)).toBe('7');
    expect(tiny.toRows()).toEqual(['F-7', '|#|', 'L-J']);

    const ex1 = parseMainboard(`\r\n  ${EXAMPLE1_INPUT}  \r\n\r\n`);
    expect(ex1.height).toBe(6);
    expect(ex1.width).toBe(6);
    expect(ex1.obstructionCount).toBe(2);
    expect(ex1.initialKnownCount).toBe(4);
  });

  it('computes exact BigInt tile and board print times', () => {
    expect(isPipeChar('F')).toBe(true);
    expect(isPipeChar('#')).toBe(false);
    expect(PIPE_MASK['|']).toBe(5);
    expect(tilePrintTime('J', 25, 2)).toBe(26338n);
    const tiny = parseMainboard(TINY_INPUT);
    expect(computeBoardPrintTime(tiny.cells as readonly TileChar[], tiny.width, tiny.height)).toBe(
      50104n,
    );
  });

  it('rejects empty, non-rectangular, and invalid-character boards', () => {
    expect(() => parseMainboard('  \n\t\n ')).toThrow(/empty/i);
    expect(() => parseMainboard('F-7\n|#')).toThrow(/rectangular/i);
    expect(() => parseMainboard('F-7\n|X|')).toThrow(/invalid tile/i);
  });
});
