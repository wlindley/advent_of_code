import { describe, expect, it } from 'vitest';
import { parseNanobots } from './parser';

describe('2018 Day 23 parser', () => {
  it('parses nanobot positions, skips blank lines, normalizes -0, and freezes results', () => {
    const raw = `
      pos=<-0,12,-34>, r=5

      pos=<100,-200,300>,r=0
    `;
    const bots = parseNanobots(raw);
    expect(Object.isFrozen(bots)).toBe(true);
    expect(bots).toHaveLength(2);
    expect(Object.isFrozen(bots[0])).toBe(true);
    expect(Object.is(bots[0]!.x, 0)).toBe(true);
    expect(bots[0]).toEqual({ index: 0, x: 0, y: 12, z: -34, r: 5 });
    expect(bots[1]).toEqual({ index: 1, x: 100, y: -200, z: 300, r: 0 });
  });

  it('rejects empty, malformed, negative-radius, and unsafe-integer inputs', () => {
    expect(() => parseNanobots('')).toThrow(SyntaxError);
    expect(() => parseNanobots('   \n\t\n ')).toThrow(SyntaxError);
    expect(() => parseNanobots('pos=<1,2,3>')).toThrow(SyntaxError);
    expect(() => parseNanobots('pos=<1,2,3>, r=-1')).toThrow(SyntaxError);
    expect(() => parseNanobots('pos=<99999999999999999999,0,0>, r=1')).toThrow(RangeError);
  });
});
