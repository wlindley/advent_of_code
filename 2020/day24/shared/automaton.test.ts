import { describe, expect, it } from 'vitest';
import { HexFloorAutomaton } from './automaton';
import { HEX_NEIGHBOR_DELTAS, parseLobbyPlan, type HexCoord } from './hex';

const OFFICIAL_EXAMPLE = `sesenwnenenewseeswwswswwnenewsewsw
neeenesenwnwwswnenewnwwsewnenwseswesw
seswneswswsenwwnwse
nwnwneseeswswnenewneswwnewseswneseene
swweswneswnenwsewnwneneseenw
eesenwseswswnenwswnwnwsewwnwsene
sewnenenenesenwsewnenwwwse
wenwwweseeeweswwwnwwe
wsweesenenewnwwnwsenewsenwwsesesenwne
neeswseenwwswnwswswnw
nenwswwsewswnenenewsenwsenwnesesenew
enewnwewneswsewnwswenweswnenwsenwsw
sweneswneswneneenwnewenewwneswswnese
swwesenesewenwneswnwwneseswwne
enesenwswwswneneswsenwnewswseenwsese
wnwnesenesenenwwnenwsewesewsesesew
nenewswnwewswnenesenwnesewesw
eneswnwswnwsenenwnwnwwseeswneewsenese
neswnwewnwnwseenwseesewsenwsweewe
wseweeenwnesenwwwswnew`;

function keyOf(q: number, r: number): string { return `${q},${r}`; }
function parseKey(key: string): HexCoord {
  const [q, r] = key.split(',').map(Number);
  return { q: q!, r: r! };
}

function oracleFlipAll(coords: readonly HexCoord[]): Set<string> {
  const black = new Set<string>();
  for (const { q, r } of coords) {
    const k = keyOf(q, r);
    if (black.has(k)) black.delete(k);
    else black.add(k);
  }
  return black;
}

function oracleStep(black: Set<string>): Set<string> {
  const counts = new Map<string, number>();
  for (const k of black) {
    const { q, r } = parseKey(k);
    for (const d of HEX_NEIGHBOR_DELTAS) {
      const nk = keyOf(q + d.q, r + d.r);
      counts.set(nk, (counts.get(nk) ?? 0) + 1);
    }
  }
  const next = new Set<string>();
  for (const [k, n] of counts) {
    if (n === 2 || (n === 1 && black.has(k))) next.add(k);
  }
  return next;
}

function seededCoords(seed: number, count: number): readonly HexCoord[] {
  let s = seed >>> 0;
  const coords: HexCoord[] = [];
  for (let i = 0; i < count; i += 1) {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    const q = (s % 13) - 6;
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    const r = (s % 13) - 6;
    coords.push({ q, r });
  }
  return coords;
}

describe('HexFloorAutomaton', () => {
  it('validates constructor bounds and maxDays', () => {
    expect(() => new HexFloorAutomaton({ minQ: 1, maxQ: 0, minR: 0, maxR: 0 }, 0)).toThrow(RangeError);
    expect(() => new HexFloorAutomaton({ minQ: 0, maxQ: 0, minR: 0, maxR: 0 }, -1)).toThrow(RangeError);
    expect(() => new HexFloorAutomaton({ minQ: 0, maxQ: 0, minR: 0, maxR: 0 }, 1.5)).toThrow(RangeError);
  });

  it('enforces flipTile, stepDay, and snapshotFlip boundary guards', () => {
    const aut = new HexFloorAutomaton({ minQ: -1, maxQ: 1, minR: -1, maxR: 1 }, 1);
    expect(aut.day).toBe(0);
    expect(aut.maxDays).toBe(1);
    expect(() => aut.flipTile({ q: -2, r: 0 })).toThrow(RangeError);
    expect(() => aut.flipTile({ q: 2, r: 0 })).toThrow(RangeError);
    expect(() => aut.flipTile({ q: 0, r: -2 })).toThrow(RangeError);
    expect(() => aut.flipTile({ q: 0, r: 2 })).toThrow(RangeError);
    expect(() => aut.flipTile({ q: 0.5, r: 0 })).toThrow(RangeError);
    expect(() => aut.snapshotFlip({ q: 2, r: 0 })).toThrow(RangeError);
    expect(() => aut.snapshotFlip({ q: 0, r: 0.5 })).toThrow(RangeError);

    aut.stepDay();
    expect(aut.day).toBe(1);
    expect(() => aut.flipTile({ q: 0, r: 0 })).toThrow(Error);
    expect(() => aut.stepDay()).toThrow(RangeError);
  });

  it('produces flip and day diff snapshots including 1x1 all-white floor', () => {
    const aut = new HexFloorAutomaton({ minQ: 0, maxQ: 1, minR: 0, maxR: 0 }, 1);
    expect(aut.snapshotFlip(null).blackCount).toBe(0);
    aut.flipTile({ q: 1, r: 0 });
    const afterBlack = aut.snapshotFlip({ q: 1, r: 0 });
    expect(afterBlack.stateAt(1, 0)).toBe(2);
    expect(afterBlack.blackCount).toBe(1);

    aut.flipTile({ q: 1, r: 0 });
    const afterWhite = aut.snapshotFlip({ q: 1, r: 0 });
    expect(afterWhite.stateAt(1, 0)).toBe(3);
    expect(afterWhite.blackCount).toBe(0);

    const day0Empty = aut.snapshotDay();
    expect(day0Empty.bounds).toEqual({ minQ: 0, maxQ: 0, minR: 0, maxR: 0 });
    expect(day0Empty.blackCount).toBe(0);

    aut.flipTile({ q: 0, r: 0 });
    aut.flipTile({ q: 1, r: 0 });
    expect(aut.snapshotDay().stateAt(0, 0)).toBe(1);
    aut.stepDay();
    const day1 = aut.snapshotDay();
    expect(day1.survivingCount).toBe(2);
    expect(day1.bornCount).toBe(2);
    expect(day1.dyingCount).toBe(0);
  });

  it('matches official example counts and sparse Conway oracle across 100 days', () => {
    const plan = parseLobbyPlan(OFFICIAL_EXAMPLE);
    const aut = new HexFloorAutomaton(plan.initialBounds, 100);
    for (const p of plan.paths) aut.flipTile(p.target);
    let oracle = oracleFlipAll(plan.paths.map((p) => p.target));
    const expectedByDay = new Map([[0, 10], [1, 15], [2, 12], [3, 25], [4, 14], [8, 37], [100, 2208]]);
    for (let d = 0; d <= 100; d += 1) {
      expect(aut.blackCount).toBe(oracle.size);
      const expected = expectedByDay.get(d);
      if (expected !== undefined) expect(aut.blackCount).toBe(expected);
      if (d < 100) { aut.stepDay(); oracle = oracleStep(oracle); }
    }
  });

  it('matches sparse Conway oracle across 15 seeded random layouts over days 0..8', () => {
    for (let seed = 1; seed <= 15; seed += 1) {
      const coords = seededCoords(seed * 7919, 25);
      const aut = new HexFloorAutomaton({ minQ: -6, maxQ: 6, minR: -6, maxR: 6 }, 8);
      for (const c of coords) aut.flipTile(c);
      let oracle = oracleFlipAll(coords);
      for (let d = 0; d <= 8; d += 1) {
        const snap = aut.snapshotDay();
        expect(aut.blackCount).toBe(oracle.size);
        expect(snap.blackCount).toBe(oracle.size);
        for (const k of oracle) {
          const c = parseKey(k);
          expect([1, 2]).toContain(snap.stateAt(c.q, c.r));
        }
        if (d < 8) { aut.stepDay(); oracle = oracleStep(oracle); }
      }
    }
  });
});
