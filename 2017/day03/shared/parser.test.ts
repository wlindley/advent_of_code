import { describe, expect, it } from 'vitest';
import { parseSpiralTarget } from './parser';

describe('parseSpiralTarget', () => {
  it('parses trimmed positive safe integer targets', () => {
    expect(parseSpiralTarget('1')).toBe(1);
    expect(parseSpiralTarget('  312051\r\n')).toBe(312051);
  });

  it('rejects empty, non-numeric, and negative inputs', () => {
    expect(() => parseSpiralTarget('')).toThrow(/positive integer/i);
    expect(() => parseSpiralTarget('   \n')).toThrow(/positive integer/i);
    expect(() => parseSpiralTarget('-5')).toThrow(/positive integer/i);
    expect(() => parseSpiralTarget('12abc')).toThrow(/positive integer/i);
    expect(() => parseSpiralTarget('1.5')).toThrow(/positive integer/i);
  });

  it('rejects zero and unsafe integers', () => {
    expect(() => parseSpiralTarget('0')).toThrow(/safe integer >= 1/i);
    expect(() => parseSpiralTarget('9007199254740992')).toThrow(/safe integer >= 1/i);
  });
});
