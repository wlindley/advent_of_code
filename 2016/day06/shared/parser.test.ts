import { describe, expect, it } from 'vitest';
import { parseSignalLines, validateSignalLines } from './parser';

describe('parseSignalLines', () => {
  it('parses equal-width lowercase lines and freezes the result', () => {
    const lines = parseSignalLines('  eedadn\r\ndrvtee\n  eandsr  \n');
    expect(lines).toEqual(['eedadn', 'drvtee', 'eandsr']);
    expect(Object.isFrozen(lines)).toBe(true);
  });

  it('accepts a single valid lowercase line', () => {
    expect(parseSignalLines('abc')).toEqual(['abc']);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseSignalLines('')).toThrow(/empty/i);
    expect(() => parseSignalLines('   \n\t\r\n  ')).toThrow(/empty/i);
  });

  it('rejects inner blank lines', () => {
    expect(() => parseSignalLines('eedadn\n\ndrvtee')).toThrow(/empty line/i);
    expect(() => parseSignalLines('eedadn\n   \ndrvtee')).toThrow(/empty line/i);
  });

  it('rejects non-lowercase or non-ASCII characters', () => {
    expect(() => parseSignalLines('eedadn\ndrvtEe')).toThrow(/lowercase/i);
    expect(() => parseSignalLines('eedadn\ndrv1ee')).toThrow(/lowercase/i);
    expect(() => parseSignalLines('eedadn\ndrv tee')).toThrow(/lowercase/i);
  });

  it('rejects ragged or mismatched line widths', () => {
    expect(() => parseSignalLines('eedadn\ndrvte')).toThrow(/width/i);
    expect(() => parseSignalLines('eedadn\ndrvteex')).toThrow(/width/i);
  });

  it('validates line arrays directly via validateSignalLines', () => {
    expect(() => validateSignalLines([])).toThrow(/empty/i);
    expect(validateSignalLines(['abc', 'def'])).toBe(3);
  });
});
