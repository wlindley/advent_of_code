import { describe, expect, it } from 'vitest';
import {
  DIR_E,
  DIR_N,
  DIR_S,
  DIR_W,
  DISTANT_ROOMS_1000_POLICY,
  FURTHEST_ROOM_POLICY,
  FacilityMap,
  RegularMapSolver,
  RouteRegex,
  buildFacilityMap,
  parseRouteRegex,
  traceFacilityWave,
} from './index';

describe('2018 Day 20 shared regular map', () => {
  it('parses valid route regexes and rejects malformed inputs', () => {
    const route = parseRouteRegex('  ^WNE$ \n');
    expect(route).toBeInstanceOf(RouteRegex);
    expect(route.pattern).toBe('^WNE$');
    expect(route.body).toBe('WNE');
    expect(Object.isFrozen(route)).toBe(true);

    expect(parseRouteRegex('^$').body).toBe('');

    expect(() => parseRouteRegex('')).toThrow(SyntaxError);
    expect(() => parseRouteRegex('^')).toThrow(SyntaxError);
    expect(() => parseRouteRegex('WNE$')).toThrow(SyntaxError);
    expect(() => parseRouteRegex('^WNE')).toThrow(SyntaxError);
    expect(() => parseRouteRegex('^W^NE$')).toThrow(SyntaxError);
    expect(() => parseRouteRegex('^WN$E$')).toThrow(SyntaxError);
    expect(() => parseRouteRegex('^WNX$')).toThrow(SyntaxError);
    expect(() => parseRouteRegex('^N(E|W$')).toThrow(SyntaxError);
    expect(() => parseRouteRegex('^N)E($')).toThrow(SyntaxError);
    expect(() => parseRouteRegex('^N|E$')).toThrow(SyntaxError);
  });

  it('solves all five official AoC examples accurately', () => {
    const solver = new RegularMapSolver(FURTHEST_ROOM_POLICY);
    expect(solver.mode).toBe('furthest-room');
    expect(solver.threshold).toBe(0);
    expect(solver.policyLabel).toBe('Furthest Room (Max Doors)');

    expect(solver.solve(solver.parse('^WNE$'))).toBe(3);
    expect(solver.solve(solver.parse('^ENWWW(NEEE|SSE(EE|N))$'))).toBe(10);
    expect(solver.solve(solver.parse('^ENNWSWW(NEWS|)SSSEEN(WNSE|)EE(SWEN|)NNN$'))).toBe(18);
    expect(solver.solve(solver.parse('^ESSWWN(E|NNENN(EESS(WNSE|)SSS|WWWSSSSE(SW|NNNE)))$'))).toBe(23);
    expect(
      solver.solve(solver.parse('^WSSEESWWWNW(S|NENNEEEENN(ESSSSW(NWSW|SSEN)|WSWWN(E|WWS(E|SS))))$')),
    ).toBe(31);
  });

  it('handles non-detour branch-with-suffix via set-of-positions tracking', () => {
    const map = buildFacilityMap(parseRouteRegex('^N(E|W)N$'));
    expect(map.roomCount).toBe(6);
    expect(map.maxDistance).toBe(3);
    expect(map.distanceAt(0, 0)).toBe(0);
    expect(map.distanceAt(0, -1)).toBe(1);
    expect(map.distanceAt(1, -1)).toBe(2);
    expect(map.distanceAt(-1, -1)).toBe(2);
    expect(map.distanceAt(1, -2)).toBe(3);
    expect(map.distanceAt(-1, -2)).toBe(3);
    expect(map.distanceAt(0, -2)).toBe(-1);
    expect(map.doorMaskAt(0, 0)).toBe(DIR_N);
    expect(map.doorMaskAt(0, -1)).toBe(DIR_S | DIR_E | DIR_W);
    expect(map.doorMaskAt(1, -2)).toBe(DIR_S);
  });

  it('handles empty route, defensive copies, immutability, and distance thresholds', () => {
    const emptyMap = buildFacilityMap(parseRouteRegex('^$'));
    expect(emptyMap.width).toBe(1);
    expect(emptyMap.height).toBe(1);
    expect(emptyMap.originX).toBe(0);
    expect(emptyMap.originY).toBe(0);
    expect(emptyMap.roomCount).toBe(1);
    expect(emptyMap.maxDistance).toBe(0);
    expect(emptyMap.doorMaskAt(0, 0)).toBe(0);
    expect(emptyMap.distanceAt(0, 0)).toBe(0);
    expect(Object.isFrozen(emptyMap)).toBe(true);

    const sample = buildFacilityMap(parseRouteRegex('^ENWWW(NEEE|SSE(EE|N))$'));
    expect(sample.countRoomsAtLeast(0)).toBe(sample.roomCount);
    expect(sample.countRoomsAtLeast(10)).toBe(1);
    expect(sample.countRoomsAtLeast(11)).toBe(0);
    expect(sample.countRoomsAtLeast(1000)).toBe(0);

    const doorsCopy = sample.extractDoorsCopy();
    const distCopy = sample.extractDistancesCopy();
    expect(Object.isFrozen(doorsCopy)).toBe(false);
    expect(Object.isFrozen(distCopy)).toBe(false);
    doorsCopy[0] = 255;
    distCopy[0] = 999;
    expect(sample.doorMaskAt(sample.minX, sample.minY)).not.toBe(255);
    expect(sample.distanceAt(sample.minX, sample.minY)).not.toBe(999);
  });

  it('validates FacilityMap invariants and coordinate bounds', () => {
    const d1 = new Uint8Array(1);
    const s1 = new Int32Array(1);
    expect(() => new FacilityMap(0, 0, 0, 1, d1, s1)).toThrow(RangeError);
    expect(() => new FacilityMap(0, 0, 1, 0, d1, s1)).toThrow(RangeError);
    expect(() => new FacilityMap(0, 0, 1.5, 1, d1, s1)).toThrow(RangeError);
    expect(() => new FacilityMap(0, 0, 1, 1.5, d1, s1)).toThrow(RangeError);
    expect(() => new FacilityMap(0, 0, 1, 1, new Uint8Array(2), s1)).toThrow(RangeError);
    expect(() => new FacilityMap(0, 0, 1, 1, d1, new Int32Array(2))).toThrow(RangeError);
    expect(() => new FacilityMap(0.5, 0, 1, 1, d1, s1)).toThrow(RangeError);
    expect(() => new FacilityMap(0, 0.5, 1, 1, d1, s1)).toThrow(RangeError);
    expect(() => new FacilityMap(1, 0, 1, 1, d1, s1)).toThrow(RangeError);
    expect(() => new FacilityMap(-2, 0, 1, 1, d1, s1)).toThrow(RangeError);
    expect(() => new FacilityMap(0, 1, 1, 1, d1, s1)).toThrow(RangeError);
    expect(() => new FacilityMap(0, -2, 1, 1, d1, s1)).toThrow(RangeError);

    const map = buildFacilityMap(parseRouteRegex('^WNE$'));
    expect(() => map.doorMaskAt(map.minX - 1, 0)).toThrow(RangeError);
    expect(() => map.doorMaskAt(map.minX + map.width, 0)).toThrow(RangeError);
    expect(() => map.doorMaskAt(0, map.minY - 1)).toThrow(RangeError);
    expect(() => map.doorMaskAt(0, map.minY + map.height)).toThrow(RangeError);
    expect(() => map.distanceAt(0.5, 0)).toThrow(RangeError);
    expect(() => map.distanceAt(0, 0.5)).toThrow(RangeError);
  });

  it('supports Part 2 distant-rooms policy and bounded BFS wave traces', () => {
    const part2 = new RegularMapSolver(DISTANT_ROOMS_1000_POLICY);
    expect(part2.mode).toBe('distant-rooms');
    expect(part2.threshold).toBe(1000);
    expect(part2.policyLabel).toBe('Rooms >= 1000 Doors');

    const chain1005 = part2.parse(`^${'E'.repeat(1005)}$`);
    expect(part2.solve(chain1005)).toBe(6);

    const full = part2.trace(part2.parse('^ENWWW(NEEE|SSE(EE|N))$'));
    expect(full).toHaveLength(11);
    expect(full[0]).toEqual({
      stepIndex: 0,
      totalSteps: 11,
      mode: 'distant-rooms',
      waveDist: 0,
      maxDistance: 10,
      reachedRooms: 1,
      distantRoomsCount: 0,
      threshold: 1000,
    });
    expect(full[10]!.waveDist).toBe(10);
    expect(full[10]!.reachedRooms).toBe(16);
    expect(full[10]!.distantRoomsCount).toBe(0);

    const sampled = part2.trace(chain1005, { maxSteps: 50 });
    expect(sampled).toHaveLength(50);
    expect(sampled[0]!.waveDist).toBe(0);
    expect(sampled[0]!.distantRoomsCount).toBe(0);
    expect(sampled[49]!.waveDist).toBe(1005);
    expect(sampled[49]!.distantRoomsCount).toBe(6);

    expect(() => traceFacilityWave(chain1005, FURTHEST_ROOM_POLICY, 0)).toThrow(RangeError);
  });
});
