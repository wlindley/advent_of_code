import { describe, expect, it } from 'vitest';
import { parseVirusGrid } from './parser';

const OFFICIAL_EXAMPLE = '..#\n#..\n...';

describe('parseVirusGrid', () => {
  it('parses the odd-sized grid into centered infected offsets and trims outer blank lines', () => {
    const parsed = parseVirusGrid(`\r\n  ${OFFICIAL_EXAMPLE.replace(/\n/g, '  \r\n  ')}  \n\n`);
    expect(parsed.rows).toBe(3);
    expect(parsed.cols).toBe(3);
    expect(parsed.infectedOffsets).toEqual([
      { dr: -1, dc: 1 },
      { dr: 0, dc: -1 },
    ]);
    expect(Object.isFrozen(parsed)).toBe(true);
    expect(Object.isFrozen(parsed.infectedOffsets)).toBe(true);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseVirusGrid('')).toThrow(/empty/i);
    expect(() => parseVirusGrid('   \n \n  ')).toThrow(/empty/i);
  });

  it('rejects non-rectangular grids', () => {
    expect(() => parseVirusGrid('..#\n#.\n...')).toThrow(/rectangular/i);
    expect(() => parseVirusGrid('..#\n\n...')).toThrow(/rectangular/i);
  });

  it('rejects grids with even row or column counts', () => {
    expect(() => parseVirusGrid('..\n.#')).toThrow(/odd/i);
    expect(() => parseVirusGrid('...\n.#.')).toThrow(/odd/i);
    expect(() => parseVirusGrid('..\n.#\n..')).toThrow(/odd/i);
  });

  it('rejects invalid grid characters', () => {
    expect(() => parseVirusGrid('..#\n#X.\n...')).toThrow(/invalid/i);
  });
});
