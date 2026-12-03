import { describe, expect, it } from 'vitest';
import {
  RoomSecuritySolver,
  SUM_REAL_SECTORS_POLICY,
  analyzeRoom,
  createDecryptedSearchPolicy,
  decryptRoomName,
} from './rooms';
import { parseRoomLines } from './parser';

const EXAMPLE_ROOMS = parseRoomLines([
  'aaaaa-bbb-z-y-x-123[abxyz]',
  'a-b-c-d-e-f-g-h-987[abcde]',
  'not-a-real-room-404[oarel]',
  'totally-real-room-200[decoy]',
].join('\n'));

describe('room analysis and checksums', () => {
  it('ranks letters by frequency descending then alphabetically ascending', () => {
    const first = analyzeRoom(EXAMPLE_ROOMS[0]!);
    expect(first.isReal).toBe(true);
    expect(first.expectedChecksum).toBe('abxyz');
    expect(first.topLetters).toEqual([
      { letter: 'a', count: 5 },
      { letter: 'b', count: 3 },
      { letter: 'x', count: 1 },
      { letter: 'y', count: 1 },
      { letter: 'z', count: 1 },
    ]);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.topLetters)).toBe(true);
    expect(Object.isFrozen(first.topLetters[0])).toBe(true);

    const tied = analyzeRoom(EXAMPLE_ROOMS[1]!);
    expect(tied.isReal).toBe(true);
    expect(tied.expectedChecksum).toBe('abcde');
  });

  it('rejects decoy rooms and rooms with fewer than five distinct letters', () => {
    expect(analyzeRoom(EXAMPLE_ROOMS[2]!).isReal).toBe(true);
    const decoy = analyzeRoom(EXAMPLE_ROOMS[3]!);
    expect(decoy.isReal).toBe(false);
    expect(decoy.expectedChecksum).toBe('loart');

    const short = analyzeRoom(parseRoomLines('aaa-bb-c-10[abcde]')[0]!);
    expect(short.isReal).toBe(false);
    expect(short.expectedChecksum).toBe('abc');
  });
});

describe('decryptRoomName', () => {
  it('shifts letters modulo 26 and replaces hyphens with spaces', () => {
    expect(decryptRoomName('qzmt-zixmtkozy-ivhz', 343)).toBe('very encrypted name');
    expect(decryptRoomName('abc-xyz', 26)).toBe('abc xyz');
    expect(decryptRoomName('abc-xyz', 0)).toBe('abc xyz');
  });

  it('rejects negative or non-integer sector IDs', () => {
    expect(() => decryptRoomName('abc', -1)).toThrow(RangeError);
    expect(() => decryptRoomName('abc', 1.5)).toThrow(RangeError);
  });
});

describe('RoomPolicy implementations and RoomSecuritySolver', () => {
  it('sums real sector IDs under SUM_REAL_SECTORS_POLICY', () => {
    const solver = new RoomSecuritySolver(SUM_REAL_SECTORS_POLICY);
    expect(solver.mode).toBe('checksums');
    expect(solver.solve(EXAMPLE_ROOMS)).toBe(1514);
    expect(SUM_REAL_SECTORS_POLICY.isMatch('anything', true)).toBe(false);
  });

  it('validates targetPhrase and resolves unique matching real room in decrypt policy', () => {
    expect(() => createDecryptedSearchPolicy('')).toThrow(/empty/i);

    const rooms = parseRoomLines([
      'totally-real-room-200[decoy]',
      'qzmt-zixmtkozy-ivhz-343[zimth]',
      'not-a-real-room-404[oarel]',
    ].join('\n'));
    const policy = createDecryptedSearchPolicy('encrypted');
    expect(policy.mode).toBe('decrypt');
    expect(policy.evaluate(rooms)).toBe(343);
    expect(policy.isMatch('very encrypted name', true)).toBe(true);
    expect(policy.isMatch('very encrypted name', false)).toBe(false);
  });

  it('throws when decrypt policy finds zero or multiple matching real rooms', () => {
    const policy = createDecryptedSearchPolicy('north');
    expect(() => policy.evaluate(EXAMPLE_ROOMS)).toThrow(/no real room/i);

    const dupes = parseRoomLines([
      'a-b-c-d-e-26[abcde]',
      'a-b-c-d-e-52[abcde]',
    ].join('\n'));
    const multiPolicy = createDecryptedSearchPolicy('a b');
    expect(() => multiPolicy.evaluate(dupes)).toThrow(/unique/i);
  });

  it('builds frozen trace frames with default and bounded maxSteps in checksums mode', () => {
    const solver = new RoomSecuritySolver(SUM_REAL_SECTORS_POLICY);
    const allFrames = solver.trace(EXAMPLE_ROOMS);
    expect(allFrames).toHaveLength(4);
    expect(Object.isFrozen(allFrames)).toBe(true);
    expect(Object.isFrozen(allFrames[0])).toBe(true);
    expect(allFrames[0]).toMatchObject({
      step: 1,
      totalRooms: 4,
      mode: 'checksums',
      isReal: true,
      isMatch: false,
      realCountSoFar: 1,
      sectorSumSoFar: 123,
    });
    expect(allFrames[3]).toMatchObject({
      step: 4,
      totalRooms: 4,
      isReal: false,
      realCountSoFar: 3,
      sectorSumSoFar: 1514,
    });

    const sampled = solver.trace(EXAMPLE_ROOMS, { maxSteps: 2 });
    expect(sampled.map((f) => f.step)).toEqual([1, 4]);
    expect(() => solver.trace(EXAMPLE_ROOMS, { maxSteps: 0 })).toThrow(RangeError);
  });

  it('always includes matching room when sampling in decrypt mode', () => {
    const filler = Array.from({ length: 9 }, (_, i) => `a-b-c-d-e-${i * 26}[abcde]`);
    filler[5] = 'qzmt-zixmtkozy-ivhz-343[zimth]';
    const rooms = parseRoomLines(filler.join('\n'));
    const solver = new RoomSecuritySolver(createDecryptedSearchPolicy('encrypted'));

    const frames = solver.trace(rooms, { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames.some((f) => f.room.sectorId === 343 && f.isMatch)).toBe(true);

    const single = solver.trace(rooms, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.room.sectorId).toBe(343);

    const noMatchFrames = solver.trace(EXAMPLE_ROOMS, { maxSteps: 2 });
    expect(noMatchFrames.every((f) => !f.isMatch)).toBe(true);
  });
});
