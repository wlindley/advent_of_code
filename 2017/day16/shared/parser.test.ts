import { describe, expect, it } from 'vitest';
import { parseDanceMoves } from './parser';

describe('parseDanceMoves', () => {
  it('parses spin, exchange, and partner moves with outer whitespace into frozen records', () => {
    const moves = parseDanceMoves('  s1,x3/4,pe/b,s0,s16,x0/15,pa/p \n');
    expect(moves).toEqual([
      { kind: 'spin', size: 1 },
      { kind: 'exchange', posA: 3, posB: 4 },
      { kind: 'partner', nameA: 4, nameB: 1 },
      { kind: 'spin', size: 0 },
      { kind: 'spin', size: 16 },
      { kind: 'exchange', posA: 0, posB: 15 },
      { kind: 'partner', nameA: 0, nameB: 15 },
    ]);
    expect(Object.isFrozen(moves)).toBe(true);
    expect(Object.isFrozen(moves[0])).toBe(true);
  });

  it('rejects empty input and empty tokens', () => {
    expect(() => parseDanceMoves('')).toThrow();
    expect(() => parseDanceMoves('   \n\t ')).toThrow();
    expect(() => parseDanceMoves('s1,,x3/4')).toThrow();
    expect(() => parseDanceMoves('s1,')).toThrow();
  });

  it('rejects unknown move prefixes', () => {
    expect(() => parseDanceMoves('z1')).toThrow(/Unknown dance move/);
    expect(() => parseDanceMoves('q0/1')).toThrow(/Unknown dance move/);
  });

  it('rejects invalid spin sizes', () => {
    expect(() => parseDanceMoves('s')).toThrow();
    expect(() => parseDanceMoves('s-1')).toThrow();
    expect(() => parseDanceMoves('s1.5')).toThrow();
    expect(() => parseDanceMoves('sabc')).toThrow();
    expect(() => parseDanceMoves('s17')).toThrow(/Spin size/);
  });

  it('rejects invalid exchange positions', () => {
    expect(() => parseDanceMoves('x3')).toThrow();
    expect(() => parseDanceMoves('x3/4/5')).toThrow();
    expect(() => parseDanceMoves('x-1/2')).toThrow();
    expect(() => parseDanceMoves('xa/b')).toThrow();
    expect(() => parseDanceMoves('x16/0')).toThrow(/Exchange position/);
    expect(() => parseDanceMoves('x0/16')).toThrow(/Exchange position/);
  });

  it('rejects invalid partner names', () => {
    expect(() => parseDanceMoves('pe')).toThrow();
    expect(() => parseDanceMoves('pa/b/c')).toThrow();
    expect(() => parseDanceMoves('p1/2')).toThrow();
    expect(() => parseDanceMoves('pA/b')).toThrow();
    expect(() => parseDanceMoves('pab/c')).toThrow();
    expect(() => parseDanceMoves('pq/a')).toThrow(/Partner name/);
    expect(() => parseDanceMoves('pa/q')).toThrow(/Partner name/);
  });
});
