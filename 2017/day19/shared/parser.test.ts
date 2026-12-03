import { describe, expect, it } from 'vitest';
import { parseTubeDiagram } from './parser';

const OFFICIAL_EXAMPLE = [
  '     |          ',
  '     |  +--+    ',
  '     A  |  C    ',
  ' F---|----E|--+ ',
  '     |  |  |  D ',
  '     +B-+  +--+ ',
].join('\n');

describe('parseTubeDiagram', () => {
  it('parses the official example preserving leading spaces and finding startCol', () => {
    const diagram = parseTubeDiagram(OFFICIAL_EXAMPLE);
    expect(diagram.rows).toBe(6);
    expect(diagram.cols).toBe(16);
    expect(diagram.startCol).toBe(5);
    expect(diagram.grid[0]).toBe('     |          ');
    expect(Object.isFrozen(diagram)).toBe(true);
    expect(Object.isFrozen(diagram.grid)).toBe(true);
  });

  it('strips leading and trailing blank lines, handles CRLF, and right-pads ragged rows', () => {
    const raw = '\r\n   \r\n  | \r\n  A-+\r\n    \n';
    const diagram = parseTubeDiagram(raw);
    expect(diagram.rows).toBe(2);
    expect(diagram.cols).toBe(5);
    expect(diagram.startCol).toBe(2);
    expect(diagram.grid).toEqual(['  |  ', '  A-+']);
  });

  it('rejects empty or whitespace-only diagrams', () => {
    expect(() => parseTubeDiagram('')).toThrow(/empty/i);
    expect(() => parseTubeDiagram('   \n \r\n  ')).toThrow(/empty/i);
  });

  it('rejects invalid characters in the diagram', () => {
    expect(() => parseTubeDiagram('  |\n  a')).toThrow(/invalid character/i);
    expect(() => parseTubeDiagram('  |\n  #')).toThrow(/invalid character/i);
  });

  it('rejects missing or duplicate entry pipes on row 0', () => {
    expect(() => parseTubeDiagram('  A  \n  |  ')).toThrow(/entry pipe/i);
    expect(() => parseTubeDiagram(' | | \n | | ')).toThrow(/unique entry pipe/i);
  });
});
