import { describe, expect, it } from 'vitest';
import { parseFirewallRules } from './parser';
import { MAX_IPV4 } from './types';

describe('parseFirewallRules', () => {
  it('parses valid ranges, skips blank lines, and freezes output', () => {
    const parsed = parseFirewallRules(' 5-8 \n\n0-2\r\n  \r\n4-7\n');
    expect(parsed.rules).toHaveLength(3);
    expect(parsed.rules[0]!.start).toBe(5n);
    expect(parsed.rules[0]!.end).toBe(8n);
    expect(parsed.rules[2]!.start).toBe(4n);
    expect(Object.isFrozen(parsed)).toBe(true);
    expect(Object.isFrozen(parsed.rules)).toBe(true);
  });

  it('accepts boundary IPv4 bounds 0 and MAX_IPV4', () => {
    const parsed = parseFirewallRules(`0-${MAX_IPV4}`);
    expect(parsed.rules[0]!.start).toBe(0n);
    expect(parsed.rules[0]!.end).toBe(MAX_IPV4);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseFirewallRules('')).toThrow(/at least one/i);
    expect(() => parseFirewallRules('  \n\t\r\n ')).toThrow(/at least one/i);
  });

  it('rejects malformed lines and negative values', () => {
    expect(() => parseFirewallRules('abc')).toThrow(/invalid firewall rule/i);
    expect(() => parseFirewallRules('-1-5')).toThrow(/invalid firewall rule/i);
    expect(() => parseFirewallRules('1-2-3')).toThrow(/invalid firewall rule/i);
    expect(() => parseFirewallRules('1 - 2')).toThrow(/invalid firewall rule/i);
  });

  it('rejects out-of-range values exceeding MAX_IPV4', () => {
    const tooHigh = MAX_IPV4 + 1n;
    expect(() => parseFirewallRules(`0-${tooHigh}`)).toThrow(RangeError);
    expect(() => parseFirewallRules(`${tooHigh}-${tooHigh}`)).toThrow(RangeError);
  });

  it('rejects inverted ranges where start > end', () => {
    expect(() => parseFirewallRules('10-5')).toThrow(RangeError);
  });
});
