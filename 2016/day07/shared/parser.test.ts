import { describe, expect, it } from 'vitest';
import { parseIpv7Address, parseIpv7Addresses } from './parser';

describe('IPv7 address parser', () => {
  it('parses supernet and hypernet segments into frozen snapshots', () => {
    const addresses = parseIpv7Addresses('  abba[mnop]qrst\r\n[abcd]efgh[ijkl]  ');
    expect(addresses).toHaveLength(2);
    expect(Object.isFrozen(addresses)).toBe(true);

    expect(addresses[0]).toEqual({
      raw: 'abba[mnop]qrst',
      segments: [
        { kind: 'supernet', text: 'abba' },
        { kind: 'hypernet', text: 'mnop' },
        { kind: 'supernet', text: 'qrst' },
      ],
    });
    expect(Object.isFrozen(addresses[0])).toBe(true);
    expect(Object.isFrozen(addresses[0]!.segments)).toBe(true);
    expect(Object.isFrozen(addresses[0]!.segments[0])).toBe(true);

    expect(addresses[1]).toEqual({
      raw: '[abcd]efgh[ijkl]',
      segments: [
        { kind: 'hypernet', text: 'abcd' },
        { kind: 'supernet', text: 'efgh' },
        { kind: 'hypernet', text: 'ijkl' },
      ],
    });
  });

  it('parses a single supernet-only address', () => {
    const parsed = parseIpv7Address('ioxxoj', 1);
    expect(parsed.segments).toEqual([{ kind: 'supernet', text: 'ioxxoj' }]);
  });

  it('rejects empty input and inner blank lines', () => {
    expect(() => parseIpv7Addresses('')).toThrow(/empty/i);
    expect(() => parseIpv7Addresses('   \n  ')).toThrow(/empty/i);
    expect(() => parseIpv7Addresses('abba[mnop]qrst\n\nabcd[bddb]xyyx')).toThrow(/line 2/i);
    expect(() => parseIpv7Address('   ', 3)).toThrow(/line 3/i);
  });

  it('rejects nested brackets, unmatched brackets, empty hypernets, and invalid characters', () => {
    expect(() => parseIpv7Addresses('ab[cd[ef]]gh')).toThrow(/nested/i);
    expect(() => parseIpv7Addresses('ab]cd')).toThrow(/unmatched '\]'/i);
    expect(() => parseIpv7Addresses('ab[cd')).toThrow(/unmatched '\['/i);
    expect(() => parseIpv7Addresses('ab[]cd')).toThrow(/empty hypernet/i);
    expect(() => parseIpv7Addresses('AB[cd]ef')).toThrow(/invalid character/i);
    expect(() => parseIpv7Addresses('ab[c1]ef')).toThrow(/invalid character/i);
  });
});
