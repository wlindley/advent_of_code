import { describe, expect, it } from 'vitest';
import { parsePipeRecords } from './parser';

const EXAMPLE_INPUT = [
  '0 <-> 2',
  '1 <-> 1',
  '2 <-> 0, 3, 4',
  '3 <-> 2, 4',
  '4 <-> 2, 3, 6',
  '5 <-> 6',
  '6 <-> 4, 5',
].join('\n');

describe('parsePipeRecords', () => {
  it('parses the official example into frozen PipeRecord entries', () => {
    const records = parsePipeRecords(EXAMPLE_INPUT);
    expect(records).toHaveLength(7);
    expect(records[0]).toEqual({ id: 0, neighbors: [2] });
    expect(records[2]).toEqual({ id: 2, neighbors: [0, 3, 4] });
    expect(Object.isFrozen(records)).toBe(true);
    expect(Object.isFrozen(records[0])).toBe(true);
    expect(Object.isFrozen(records[0]!.neighbors)).toBe(true);
  });

  it('ignores blank lines and handles CRLF line endings', () => {
    const records = parsePipeRecords('\r\n 0 <-> 1, 2 \r\n\r\n 1 <-> 0 \r\n 2 <-> 0 \r\n');
    expect(records).toEqual([
      { id: 0, neighbors: [1, 2] },
      { id: 1, neighbors: [0] },
      { id: 2, neighbors: [0] },
    ]);
  });

  it('throws on empty or whitespace-only input', () => {
    expect(() => parsePipeRecords('')).toThrow(/empty/i);
    expect(() => parsePipeRecords('  \r\n  \n')).toThrow(/empty/i);
  });

  it('throws on malformed pipe lines', () => {
    expect(() => parsePipeRecords('0 -> 1')).toThrow(/invalid pipe record/i);
    expect(() => parsePipeRecords('0 <-> ')).toThrow(/invalid pipe record/i);
    expect(() => parsePipeRecords('abc <-> 1')).toThrow(/invalid pipe record/i);
  });

  it('throws on duplicate program IDs', () => {
    expect(() => parsePipeRecords('0 <-> 1\n0 <-> 2')).toThrow(/duplicate program id/i);
  });

  it('throws on unsafe integer program or neighbor IDs', () => {
    expect(() => parsePipeRecords('9007199254740992 <-> 0')).toThrow(/unsafe integer/i);
    expect(() => parsePipeRecords('0 <-> 9007199254740992')).toThrow(/unsafe integer/i);
  });
});
