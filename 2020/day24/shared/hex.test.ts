import { describe, expect, it } from 'vitest';
import {
  assertValidHexBounds,
  HEX_DIRECTION_VECTORS,
  HEX_NEIGHBOR_DELTAS,
  HexPath,
  LobbyPlan,
  parseHexDirections,
  parseLobbyPlan,
} from './hex';

describe('hex module', () => {
  it('defines frozen axial vectors and six unique neighbor deltas', () => {
    expect(Object.isFrozen(HEX_DIRECTION_VECTORS)).toBe(true);
    expect(Object.isFrozen(HEX_NEIGHBOR_DELTAS)).toBe(true);
    expect(HEX_NEIGHBOR_DELTAS.length).toBe(6);
    expect(HEX_DIRECTION_VECTORS.e.q + HEX_DIRECTION_VECTORS.w.q).toBe(0);
    expect(HEX_DIRECTION_VECTORS.se.r + HEX_DIRECTION_VECTORS.nw.r).toBe(0);
    expect(HEX_DIRECTION_VECTORS.sw.q + HEX_DIRECTION_VECTORS.ne.q).toBe(0);
    expect(HEX_DIRECTION_VECTORS.sw.r + HEX_DIRECTION_VECTORS.ne.r).toBe(0);
  });

  it('validates integer hex bounds', () => {
    expect(() => assertValidHexBounds({ minQ: -2, maxQ: 2, minR: -1, maxR: 1 })).not.toThrow();
    expect(() => assertValidHexBounds({ minQ: 0, maxQ: 0, minR: 0, maxR: 0 })).not.toThrow();
    expect(() => assertValidHexBounds({ minQ: 0.5, maxQ: 1, minR: 0, maxR: 1 })).toThrow(RangeError);
    expect(() => assertValidHexBounds({ minQ: 0, maxQ: 1.5, minR: 0, maxR: 1 })).toThrow(RangeError);
    expect(() => assertValidHexBounds({ minQ: 0, maxQ: 1, minR: 0.2, maxR: 1 })).toThrow(RangeError);
    expect(() => assertValidHexBounds({ minQ: 0, maxQ: 1, minR: 0, maxR: 1.2 })).toThrow(RangeError);
    expect(() => assertValidHexBounds({ minQ: 2, maxQ: 1, minR: 0, maxR: 1 })).toThrow(RangeError);
    expect(() => assertValidHexBounds({ minQ: 0, maxQ: 1, minR: 2, maxR: 1 })).toThrow(RangeError);
  });

  it('parses prefix-free hex direction lines and rejects malformed lines', () => {
    expect(parseHexDirections('esew')).toEqual(['e', 'se', 'w']);
    expect(parseHexDirections('nwwswee')).toEqual(['nw', 'w', 'sw', 'e', 'e']);
    expect(parseHexDirections('nesw')).toEqual(['ne', 'sw']);
    expect(() => parseHexDirections('')).toThrow();
    expect(() => parseHexDirections('en')).toThrow();
    expect(() => parseHexDirections('es')).toThrow();
    expect(() => parseHexDirections('nx')).toThrow();
    expect(() => parseHexDirections('sn')).toThrow();
    expect(() => parseHexDirections('x')).toThrow();
  });

  it('computes HexPath target and stepCount dynamically while staying frozen', () => {
    const loop = new HexPath(parseHexDirections('nwwswee'));
    expect(Object.isFrozen(loop)).toBe(true);
    expect(Object.isFrozen(loop.directions)).toBe(true);
    expect(loop.stepCount).toBe(5);
    expect(loop.target).toEqual({ q: 0, r: 0 });

    const adj = new HexPath(parseHexDirections('esew'));
    expect(adj.target).toEqual({ q: 0, r: 1 });
    expect(() => new HexPath([])).toThrow(RangeError);
  });

  it('builds LobbyPlan with initialBounds seeded from origin (0, 0)', () => {
    const plan = parseLobbyPlan('\r\nee\r\nse\r\n');
    expect(Object.isFrozen(plan)).toBe(true);
    expect(plan.instructionCount).toBe(2);
    expect(plan.initialBounds).toEqual({ minQ: 0, maxQ: 2, minR: 0, maxR: 1 });

    const negPlan = parseLobbyPlan('ww\nnwnw');
    expect(negPlan.initialBounds).toEqual({ minQ: -2, maxQ: 0, minR: -2, maxR: 0 });

    expect(() => new LobbyPlan([])).toThrow(RangeError);
    expect(() => parseLobbyPlan('   \n  ')).toThrow();
    expect(() => parseLobbyPlan('ee\n\nww')).toThrow();
  });
});
