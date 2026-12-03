import { describe, expect, it } from 'vitest';
import {
  axisDist,
  botIntersectsBox,
  boxMinOriginDist,
  createInitialCube,
  manhattanDist,
  originDist,
  subdivideBox,
} from './geometry';
import type { Box3D, Nanobot } from './types';

function makeBot(x: number, y: number, z: number, r: number, index = 0): Nanobot {
  return Object.freeze({ index, x, y, z, r });
}

describe('2018 Day 23 geometry', () => {
  it('computes L1 Manhattan and origin distances', () => {
    expect(manhattanDist({ x: 1, y: -2, z: 3 }, { x: -4, y: 5, z: 0 })).toBe(15);
    expect(originDist({ x: -3, y: 4, z: -5 })).toBe(12);
  });

  it('computes axis clamping distances below, inside, and above intervals', () => {
    expect(axisDist(2, 5, 10)).toBe(3);
    expect(axisDist(7, 5, 10)).toBe(0);
    expect(axisDist(14, 5, 10)).toBe(4);
  });

  it('computes minimum origin distance and bot intersection for a box', () => {
    const box: Box3D = { minX: 2, minY: -5, minZ: -3, size: 4 }; // x:[2,5], y:[-5,-2], z:[-3,0]
    expect(boxMinOriginDist(box)).toBe(4);
    expect(botIntersectsBox(makeBot(0, 0, 0, 4), box)).toBe(true);
    expect(botIntersectsBox(makeBot(0, 0, 0, 3), box)).toBe(false);
    expect(botIntersectsBox(makeBot(4, -3, -1, 0), box)).toBe(true);
  });

  it('builds a frozen power-of-two cube covering origin and all bot octants including > 2^31 spans', () => {
    const emptyCube = createInitialCube([]);
    expect(emptyCube).toEqual({ minX: 0, minY: 0, minZ: 0, size: 1 });
    expect(Object.isFrozen(emptyCube)).toBe(true);

    const bots = [makeBot(-5, 3, 2, 4, 0), makeBot(10, -2, 8, 6, 1)];
    const cube = createInitialCube(bots);
    expect(cube).toEqual({ minX: -9, minY: -8, minZ: -2, size: 32 });
    expect(Object.isFrozen(cube)).toBe(true);

    const hugeBots = [makeBot(1_500_000_000, 0, 0, 1_000_000_000, 0)];
    const hugeCube = createInitialCube(hugeBots);
    expect(hugeCube.size).toBe(4_294_967_296);
    expect(hugeCube.minX + hugeCube.size - 1 >= 2_500_000_000).toBe(true);
  });

  it('subdivides even-sized boxes into 8 frozen octants and rejects invalid sizes', () => {
    const octants = subdivideBox({ minX: -4, minY: 0, minZ: 2, size: 4 });
    expect(Object.isFrozen(octants)).toBe(true);
    expect(octants).toHaveLength(8);
    expect(octants.every((o) => Object.isFrozen(o) && o.size === 2)).toBe(true);
    expect(octants[0]).toEqual({ minX: -4, minY: 0, minZ: 2, size: 2 });
    expect(octants[7]).toEqual({ minX: -2, minY: 2, minZ: 4, size: 2 });

    expect(() => subdivideBox({ minX: 0, minY: 0, minZ: 0, size: 1 })).toThrow(RangeError);
    expect(() => subdivideBox({ minX: 0, minY: 0, minZ: 0, size: 3 })).toThrow(RangeError);
  });
});
