import { describe, expect, it } from 'vitest';
import { parseBridgeComponents } from './parser';

describe('parseBridgeComponents', () => {
  it('parses A/B lines with outer blank lines and CRLF endings into frozen components', () => {
    const raw = '\n  0/2 \r\n2/2\r\n10/1\n\n';
    const components = parseBridgeComponents(raw);

    expect(Object.isFrozen(components)).toBe(true);
    expect(components).toEqual([
      { id: 0, portA: 0, portB: 2 },
      { id: 1, portA: 2, portB: 2 },
      { id: 2, portA: 10, portB: 1 },
    ]);
    expect(Object.isFrozen(components[0])).toBe(true);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseBridgeComponents('')).toThrow(/empty/i);
    expect(() => parseBridgeComponents('   \n\r\n  ')).toThrow(/empty/i);
  });

  it('rejects malformed lines, negatives, extra slashes, and inner blank lines', () => {
    expect(() => parseBridgeComponents('0/2\n-1/3')).toThrow(/line 2/i);
    expect(() => parseBridgeComponents('2/-3')).toThrow(/line 1/i);
    expect(() => parseBridgeComponents('0/2/3')).toThrow(/line 1/i);
    expect(() => parseBridgeComponents('abc/2')).toThrow(/line 1/i);
    expect(() => parseBridgeComponents('0/2\n\n2/3')).toThrow(/line 2/i);
    expect(() => parseBridgeComponents('42')).toThrow(/line 1/i);
  });
});
