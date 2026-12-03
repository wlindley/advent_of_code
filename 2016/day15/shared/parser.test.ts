import { describe, expect, it } from 'vitest';
import { parseDiscs } from './parser';

const EXAMPLE_INPUT = [
  'Disc #1 has 5 positions; at time=0, it is at position 4.',
  'Disc #2 has 2 positions; at time=0, it is at position 1.',
].join('\n');

describe('parseDiscs', () => {
  it('parses valid sequential disc lines into frozen DiscSpec objects', () => {
    const discs = parseDiscs(`\r\n${EXAMPLE_INPUT}\r\n`);
    expect(Object.isFrozen(discs)).toBe(true);
    expect(discs).toEqual([
      { id: 1, positions: 5, startPosition: 4 },
      { id: 2, positions: 2, startPosition: 1 },
    ]);
    expect(Object.isFrozen(discs[0])).toBe(true);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseDiscs('')).toThrow(/empty/i);
    expect(() => parseDiscs('   \n\t  ')).toThrow(/empty/i);
  });

  it('rejects inner blank lines', () => {
    const withBlank = [
      'Disc #1 has 5 positions; at time=0, it is at position 4.',
      '   ',
      'Disc #2 has 2 positions; at time=0, it is at position 1.',
    ].join('\n');
    expect(() => parseDiscs(withBlank)).toThrow(/blank line/i);
  });

  it('rejects malformed lines', () => {
    expect(() => parseDiscs('Disc #1 has 5 slots at position 4.')).toThrow(/malformed/i);
  });

  it('rejects non-sequential disc IDs', () => {
    const nonSeq = [
      'Disc #1 has 5 positions; at time=0, it is at position 4.',
      'Disc #3 has 2 positions; at time=0, it is at position 1.',
    ].join('\n');
    expect(() => parseDiscs(nonSeq)).toThrow(/sequential/i);
  });

  it('rejects non-positive or unsafe-integer position counts', () => {
    expect(() => parseDiscs('Disc #1 has 0 positions; at time=0, it is at position 0.')).toThrow(
      /at least 1 position/i,
    );
    expect(() =>
      parseDiscs('Disc #1 has 99999999999999999999 positions; at time=0, it is at position 0.'),
    ).toThrow(/at least 1 position/i);
  });

  it('rejects out-of-range start positions', () => {
    expect(() => parseDiscs('Disc #1 has 5 positions; at time=0, it is at position 5.')).toThrow(
      /start position/i,
    );
  });
});
