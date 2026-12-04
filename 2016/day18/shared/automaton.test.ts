import { describe, expect, it } from 'vitest';
import { advanceRow, packRow, TrapFloorSolver, unpackRow } from './automaton';
import { parseTrapFloor } from './parser';

function naiveStep(row: string): string {
  let out = '';
  for (let i = 0; i < row.length; i += 1) {
    const left = i > 0 ? row[i - 1]! : '.';
    const right = i + 1 < row.length ? row[i + 1]! : '.';
    out += left !== right ? '^' : '.';
  }
  return out;
}

function naiveSolve(initialRow: string, rowCount: number): number {
  let row = initialRow;
  let safe = 0;
  for (let r = 0; r < rowCount; r += 1) {
    for (let i = 0; i < row.length; i += 1) {
      if (row[i] === '.') safe += 1;
    }
    row = naiveStep(row);
  }
  return safe;
}

describe('packRow / unpackRow / advanceRow', () => {
  it('round-trips rows across single and multi-word widths', () => {
    for (const row of ['.', '..^^.', '.^'.repeat(16), '^..^'.repeat(16) + '.']) {
      const packed = packRow(row);
      expect(unpackRow(packed, row.length)).toBe(row);
    }
  });

  it('advances single-word row matching Rule 90', () => {
    const prev = packRow('..^^.');
    const next = new Uint32Array(prev.length);
    const traps = advanceRow(prev, next, 0x1f);
    expect(traps).toBe(4);
    expect(unpackRow(next, 5)).toBe('.^^^^');
  });
});

describe('TrapFloorSolver', () => {
  it('validates positive integer rowCount', () => {
    expect(() => new TrapFloorSolver(0)).toThrow(RangeError);
    expect(() => new TrapFloorSolver(-3)).toThrow(RangeError);
    expect(() => new TrapFloorSolver(1.5)).toThrow(RangeError);
  });

  it('solves official 3-row and 10-row examples', () => {
    const solver3 = new TrapFloorSolver(3);
    const ex1 = solver3.parse('..^^.');
    expect(solver3.solve(ex1)).toBe('6');
    const frames = solver3.trace(ex1);
    expect(frames.map((f) => f.currentRow)).toEqual(['..^^.', '.^^^^', '^^..^']);
    expect(frames[2]).toEqual({
      rowIndex: 2,
      totalRows: 3,
      currentRow: '^^..^',
      windowStartRow: 0,
      windowRows: ['..^^.', '.^^^^', '^^..^'],
      rowSafeCount: 2,
      rowTrapCount: 3,
      cumulativeSafeCount: 6,
      cumulativeTrapCount: 9,
    });

    const solver10 = new TrapFloorSolver(10);
    expect(solver10.solve(solver10.parse('.^^.^.^^^^'))).toBe('38');
  });

  it('handles rowCount = 1', () => {
    const solver1 = new TrapFloorSolver(1);
    const input = solver1.parse('.^.^.');
    expect(solver1.solve(input)).toBe('3');
    expect(solver1.trace(input)).toHaveLength(1);
  });

  it('matches naive reference across 32-bit word boundaries (widths 32, 33, 65)', () => {
    const solver25 = new TrapFloorSolver(25);
    const patterns = [
      '^..^^.^^^..^.^..^^.^^^..^.^..^^^',
      '^..^^.^^^..^.^..^^.^^^..^.^..^^^.',
      '^..^^.^^^..^.^..^^.^^^..^.^..^^^^..^^.^^^..^.^..^^.^^^..^.^..^^^.',
    ];
    for (const pattern of patterns) {
      const input = parseTrapFloor(pattern);
      expect(solver25.solve(input)).toBe(String(naiveSolve(pattern, 25)));
      const frames = solver25.trace(input, { maxSteps: 25 });
      let expected = pattern;
      for (const frame of frames) {
        expect(frame.currentRow).toBe(expected);
        expected = naiveStep(expected);
      }
    }
  });

  it('maintains a rolling 40-row window and supports trace truncation and sampling', () => {
    const solver50 = new TrapFloorSolver(50);
    const input = solver50.parse('..^^.');
    const fullFrames = solver50.trace(input, { maxSteps: 500 });
    expect(fullFrames).toHaveLength(50);
    expect(fullFrames[49]!.windowRows).toHaveLength(40);
    expect(fullFrames[49]!.windowStartRow).toBe(10);
    expect(Object.isFrozen(fullFrames[49])).toBe(true);
    expect(Object.isFrozen(fullFrames[49]!.windowRows)).toBe(true);

    const solver100 = new TrapFloorSolver(100);
    const sampled = solver100.trace(input, { maxSteps: 2 });
    expect(sampled).toHaveLength(2);
    expect(sampled[0]!.rowIndex).toBe(0);
    expect(sampled[1]!.rowIndex).toBe(99);
    expect(sampled[1]!.windowStartRow).toBe(60);
    expect(sampled[1]!.windowRows).toHaveLength(40);
    expect(sampled[1]!.cumulativeSafeCount).toBe(Number(solver100.solve(input)));
  });

  it('rejects invalid maxSteps in trace', () => {
    const solver = new TrapFloorSolver(5);
    const input = solver.parse('..^^.');
    expect(() => solver.trace(input, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => solver.trace(input, { maxSteps: -1 })).toThrow(RangeError);
  });
});
