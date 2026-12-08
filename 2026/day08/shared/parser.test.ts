import { describe, expect, it } from 'vitest';
import { parseWordPassSpec } from './parser';

const EXAMPLE_INPUT = [
  'Seed: abcde',
  'Password start: 60',
  'Password length: 8',
].join('\n');

describe('2026 day08 shared parser', () => {
  it('parses the official example into a frozen BigInt WordPassSpec', () => {
    const spec = parseWordPassSpec(EXAMPLE_INPUT);
    expect(Object.isFrozen(spec)).toBe(true);
    expect(spec.seed).toBe('abcde');
    expect(spec.passwordStart).toBe(60n);
    expect(spec.passwordLength).toBe(8n);
  });

  it('supports CRLF, blank lines, and > 2^64 BigInt password starts', () => {
    const raw = [
      '',
      '  Seed: AbCdEf  ',
      '',
      'Password start: 18446744073709551619',
      'Password length: 16',
      '',
    ].join('\r\n');
    const spec = parseWordPassSpec(raw);
    expect(spec.seed).toBe('AbCdEf');
    expect(spec.passwordStart).toBe(18446744073709551619n);
    expect(spec.passwordLength).toBe(16n);
  });

  it('rejects empty inputs, malformed lines, duplicates, missing fields, and invalid bounds', () => {
    expect(() => parseWordPassSpec('   \n  ')).toThrow(/empty/i);
    expect(() => parseWordPassSpec('Seed abcde')).toThrow(/colon/i);
    expect(() => parseWordPassSpec('Unknown: 123\nSeed: ab\nPassword start: 1\nPassword length: 1')).toThrow(/unknown field/i);
    expect(() => parseWordPassSpec('Seed: ab\nSeed: cd\nPassword start: 1\nPassword length: 1')).toThrow(/duplicate/i);
    expect(() => parseWordPassSpec('Seed: a\nPassword start: 1\nPassword length: 1')).toThrow(/at least 2 letters/i);
    expect(() => parseWordPassSpec('Seed: ab1\nPassword start: 1\nPassword length: 1')).toThrow(/at least 2 letters/i);
    expect(() => parseWordPassSpec('Seed: ab\nPassword start: abc\nPassword length: 1')).toThrow(/positive integer/i);
    expect(() => parseWordPassSpec('Seed: ab\nPassword start: 0\nPassword length: 1')).toThrow(/positive integer/i);
    expect(() => parseWordPassSpec('Seed: ab\nPassword start: 1')).toThrow(/missing required/i);
  });
});
