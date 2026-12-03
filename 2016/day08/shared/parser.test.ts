import { describe, expect, it } from 'vitest';
import { parseScreenInstruction, parseScreenInstructions } from './parser';

describe('parseScreenInstruction', () => {
  it('parses rect, rotate row, and rotate column instructions into frozen objects', () => {
    const rect = parseScreenInstruction('rect 3x2', 1);
    const row = parseScreenInstruction('rotate row y=0 by 4', 2);
    const col = parseScreenInstruction('rotate column x=1 by 1', 3);

    expect(rect).toEqual({ kind: 'rect', width: 3, height: 2 });
    expect(row).toEqual({ kind: 'rotate-row', row: 0, amount: 4 });
    expect(col).toEqual({ kind: 'rotate-column', column: 1, amount: 1 });
    expect(Object.isFrozen(rect)).toBe(true);
    expect(Object.isFrozen(row)).toBe(true);
    expect(Object.isFrozen(col)).toBe(true);
  });

  it('trims surrounding whitespace and allows zero rotation amount', () => {
    expect(parseScreenInstruction('  rotate row y=5 by 0  ', 1)).toEqual({
      kind: 'rotate-row',
      row: 5,
      amount: 0,
    });
  });

  it('rejects empty lines, zero rect dimensions, overflowed integers, and malformed lines', () => {
    expect(() => parseScreenInstruction('   ', 1)).toThrow(/line 1/i);
    expect(() => parseScreenInstruction('rect 0x2', 2)).toThrow(/line 2/i);
    expect(() => parseScreenInstruction('rect 2x0', 3)).toThrow(/line 3/i);
    expect(() => parseScreenInstruction('rect 99999999999999999999x2', 4)).toThrow(/line 4/i);
    expect(() => parseScreenInstruction('rotate row y=99999999999999999999 by 1', 5)).toThrow(/line 5/i);
    expect(() => parseScreenInstruction('rotate column x=1 by 99999999999999999999', 6)).toThrow(/line 6/i);
    expect(() => parseScreenInstruction('rect -1x2', 7)).toThrow(/line 7/i);
    expect(() => parseScreenInstruction('rotate diag z=1 by 2', 8)).toThrow(/line 8/i);
  });
});

describe('parseScreenInstructions', () => {
  it('parses multi-line inputs including CRLF and trailing newlines into a frozen array', () => {
    const parsed = parseScreenInstructions('rect 3x2\r\nrotate column x=1 by 1\n');
    expect(parsed).toHaveLength(2);
    expect(Object.isFrozen(parsed)).toBe(true);
    expect(parsed[0]).toEqual({ kind: 'rect', width: 3, height: 2 });
    expect(parsed[1]).toEqual({ kind: 'rotate-column', column: 1, amount: 1 });
  });

  it('rejects empty input and inner blank lines', () => {
    expect(() => parseScreenInstructions('   \n  ')).toThrow(/empty/i);
    expect(() => parseScreenInstructions('rect 3x2\n\nrotate row y=0 by 4')).toThrow(/line 2/i);
  });
});
