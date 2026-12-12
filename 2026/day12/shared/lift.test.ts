import { describe, expect, it } from 'vitest';
import { liftRoomPortals, reconstructRoomPath } from './lift';
import { computeMundanePortals } from './mundane';
import { parseWorkshopBlueprint } from './parser';
import { SIDE_E, SIDE_N, SIDE_S, SIDE_W, type PortalDistances } from './types';

const EXAMPLE_INPUT = [
  'Room "T":', '', '92tt9', '2929t', 'TTt2T', 'ttt29', '99t9t', '', '##.##', '##..#', '..#..', '#...#', '##.##', '', '',
  'Room "t":', '', 't9tt9', '9t2tt', 't9t9t', 'tt22t', '9tt29', '', '##.##', '##..#', '..#..', '#..##', '##.##', '', '',
  'Room "9":', '', '92229', 'ttt9t', 't2ttt', 't9t29', '9tt9t', '', '##.##', '###.#', '..#..', '#.###', '##.##', '', '',
  'Room "2":', '', '92299', '222t2', '222t2', '9t222', '29229', '', '##.##', '#..##', '..#..', '##..#', '##.##',
].join('\n');

function idx(a: number, b: number): number {
  return a * 4 + b;
}

function mkPortals(edges: readonly (readonly [number, number, bigint])[]): PortalDistances {
  const m = new Array<bigint | null>(16).fill(null);
  for (let i = 0; i < 4; i += 1) m[i * 4 + i] = 0n;
  for (const [a, b, w] of edges) {
    m[a * 4 + b] = w;
    m[b * 4 + a] = w;
  }
  return m;
}

describe('liftRoomPortals', () => {
  it('lifts center-portal shortest distances and path segments for the example', () => {
    const bp = parseWorkshopBlueprint(EXAMPLE_INPUT);
    const m0: Record<string, PortalDistances> = {};
    for (const name of bp.roomOrder) {
      m0[name] = computeMundanePortals(bp.rooms[name]!.mundaneGrid, bp.doorCol, bp.doorRow);
    }

    const liftedT = liftRoomPortals(bp.rooms.T!, m0, bp.recursiveSize);
    expect(liftedT[idx(SIDE_W, SIDE_E)]).toBe(40n);
    expect(liftedT[idx(SIDE_N, SIDE_S)]).toBeNull();

    const lifted9 = liftRoomPortals(bp.rooms['9']!, m0, bp.recursiveSize);
    expect(lifted9[idx(SIDE_W, SIDE_E)]).toBeNull();

    const segments = reconstructRoomPath(bp.rooms.T!, m0, bp.recursiveSize, SIDE_W, SIDE_E);
    expect(segments[0]!.row).toBe(2);
    expect(segments[0]!.col).toBe(0);
    expect(segments[segments.length - 1]!.col).toBe(4);
    const total = segments.reduce((sum, s) => sum + s.cost, 0n) + BigInt(segments.length - 1);
    expect(total).toBe(40n);

    const selfPath = reconstructRoomPath(bp.rooms.T!, m0, bp.recursiveSize, SIDE_W, SIDE_W);
    expect(selfPath).toHaveLength(1);
    expect(selfPath[0]!.cost).toBe(0n);
  });

  it('rejects non-center outer portal cross-connectivity and unreachable paths', () => {
    const raw = `Room "T":

TTT
TTT
TTT

#.#
...
#.#`;
    const bp = parseWorkshopBlueprint(raw);
    const m0 = { T: computeMundanePortals(bp.rooms.T!.mundaneGrid, bp.doorCol, bp.doorRow) };
    expect(() => liftRoomPortals(bp.rooms.T!, m0, bp.recursiveSize)).toThrow(
      /Non-center outer portal/,
    );

    const trailingChild: Record<string, PortalDistances> = {
      A: mkPortals([[SIDE_N, SIDE_E, 1n]]),
      B: mkPortals([[SIDE_W, SIDE_S, 1n]]),
      C: mkPortals([[SIDE_N, SIDE_S, 1n]]),
      E: mkPortals([[SIDE_N, SIDE_E, 1n]]),
      '9': mkPortals([]),
    };
    const trailingRoom = { name: 'T', recursiveGrid: ['9AB', '99C', '99E'], mundaneGrid: [] };
    expect(() => liftRoomPortals(trailingRoom, trailingChild, 3)).toThrow(/Non-center outer portal/);

    const deadBp = parseWorkshopBlueprint('Room "T":\n\n999\n999\n999\n\n##.##\n#####\n.....\n#####\n##.##\n\nRoom "9":\n\n999\n999\n999\n\n##.##\n#####\n..#..\n#####\n##.##');
    const deadM0 = {
      T: computeMundanePortals(deadBp.rooms.T!.mundaneGrid, deadBp.doorCol, deadBp.doorRow),
      '9': computeMundanePortals(deadBp.rooms['9']!.mundaneGrid, deadBp.doorCol, deadBp.doorRow),
    };
    const lifted = liftRoomPortals(deadBp.rooms.T!, deadM0, deadBp.recursiveSize);
    expect(lifted[idx(SIDE_N, SIDE_S)]).toBeNull();
    expect(() =>
      reconstructRoomPath(deadBp.rooms.T!, deadM0, deadBp.recursiveSize, SIDE_W, SIDE_E),
    ).toThrow(/No path/);
  });

  it('skips stale heap entries when a longer detour is relaxed after a short expensive edge', () => {
    const childPortals: Record<string, PortalDistances> = {
      A: mkPortals([[SIDE_W, SIDE_E, 10n], [SIDE_W, SIDE_N, 1n]]),
      C: mkPortals([[SIDE_S, SIDE_E, 1n]]),
      H: mkPortals([[SIDE_W, SIDE_S, 1n]]),
      B: mkPortals([[SIDE_N, SIDE_W, 1n], [SIDE_W, SIDE_E, 1n]]),
      X: mkPortals([[SIDE_W, SIDE_E, 1n]]),
      D: mkPortals([]),
    };
    const room = { name: 'T', recursiveGrid: ['CHD', 'ABX', 'DDD'], mundaneGrid: [] };
    const lifted = liftRoomPortals(room, childPortals, 3);
    expect(lifted[idx(SIDE_W, SIDE_E)]).toBe(10n);
  });
});
