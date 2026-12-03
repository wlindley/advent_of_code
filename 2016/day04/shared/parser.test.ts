import { describe, expect, it } from 'vitest';
import { parseRoomLines } from './parser';

describe('parseRoomLines', () => {
  it('parses valid encrypted room entries into frozen records', () => {
    const rooms = parseRoomLines(
      'aaaaa-bbb-z-y-x-123[abxyz]\nnot-a-real-room-404[oarel]\nsingle-0[abcde]',
    );

    expect(rooms).toEqual([
      { encryptedName: 'aaaaa-bbb-z-y-x', sectorId: 123, checksum: 'abxyz' },
      { encryptedName: 'not-a-real-room', sectorId: 404, checksum: 'oarel' },
      { encryptedName: 'single', sectorId: 0, checksum: 'abcde' },
    ]);
    expect(Object.isFrozen(rooms)).toBe(true);
    expect(Object.isFrozen(rooms[0])).toBe(true);
  });

  it('trims outer blank lines, CRLF endings, and surrounding whitespace per line', () => {
    const rooms = parseRoomLines('\n  \r\n  a-b-c-10[abcde]  \r\n  x-y-20[xyabc] \n\n');
    expect(rooms).toEqual([
      { encryptedName: 'a-b-c', sectorId: 10, checksum: 'abcde' },
      { encryptedName: 'x-y', sectorId: 20, checksum: 'xyabc' },
    ]);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseRoomLines('')).toThrow(/empty/i);
    expect(() => parseRoomLines('  \n\t\r\n ')).toThrow(/empty/i);
  });

  it('rejects empty inner lines', () => {
    expect(() => parseRoomLines('a-b-1[abcde]\n\nc-d-2[cdefg]')).toThrow(/empty line/i);
    expect(() => parseRoomLines('a-b-1[abcde]\n   \nc-d-2[cdefg]')).toThrow(/empty line/i);
  });

  it.each([
    'A-b-123[abcde]',
    '-abc-123[abcde]',
    'abc--def-123[abcde]',
    'abc-123[abcd]',
    'abc-123[abcdef]',
    'abc-123[abc1e]',
    'abc-123',
    '123[abcde]',
    'abc--123[abcde]',
    'abc-12a[abcde]',
  ])('rejects malformed room line %j', (line) => {
    expect(() => parseRoomLines(line)).toThrow(/malformed/i);
  });

  it('rejects sector IDs exceeding safe integer bounds', () => {
    expect(() => parseRoomLines('abc-99999999999999999999[abcde]')).toThrow(/safe integer/i);
  });
});
