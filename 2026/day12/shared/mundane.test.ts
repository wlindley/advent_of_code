import { describe, expect, it } from 'vitest';
import { computeMundanePortals } from './mundane';
import { SIDE_E, SIDE_N, SIDE_S, SIDE_W } from './types';

function idx(a: number, b: number): number {
  return a * 4 + b;
}

describe('computeMundanePortals', () => {
  it('computes exact shortest doorway distances on the official example rooms', () => {
    const roomT = ['##.##', '##..#', '..#..', '#...#', '##.##'];
    const pT = computeMundanePortals(roomT, 2, 2);
    expect(pT[idx(SIDE_N, SIDE_N)]).toBe(0n);
    expect(pT[idx(SIDE_E, SIDE_E)]).toBe(0n);
    expect(pT[idx(SIDE_N, SIDE_S)]).toBe(6n);
    expect(pT[idx(SIDE_N, SIDE_W)]).toBe(8n);
    expect(pT[idx(SIDE_N, SIDE_E)]).toBe(4n);
    expect(pT[idx(SIDE_S, SIDE_W)]).toBe(4n);
    expect(pT[idx(SIDE_S, SIDE_E)]).toBe(4n);
    expect(pT[idx(SIDE_W, SIDE_E)]).toBe(6n);
    expect(pT[idx(SIDE_E, SIDE_W)]).toBe(6n);

    const room9 = ['##.##', '###.#', '..#..', '#.###', '##.##'];
    const p9 = computeMundanePortals(room9, 2, 2);
    expect(p9[idx(SIDE_N, SIDE_S)]).toBeNull();
    expect(p9[idx(SIDE_W, SIDE_E)]).toBeNull();

    const room2 = ['##.##', '#..##', '..#..', '##..#', '##.##'];
    const p2 = computeMundanePortals(room2, 2, 2);
    expect(p2[idx(SIDE_N, SIDE_W)]).toBe(4n);
    expect(p2[idx(SIDE_S, SIDE_E)]).toBe(4n);
    expect(p2[idx(SIDE_N, SIDE_E)]).toBeNull();
  });
});
