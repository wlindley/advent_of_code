import { describe, expect, it } from 'vitest';
import { parseStringLiterals, StringLiteral } from './literal';

describe('StringLiteral.parse', () => {
  it('parses an empty quoted string literal', () => {
    const lit = StringLiteral.parse('""');
    expect(lit.raw).toBe('""');
    expect(lit.codeLength).toBe(2);
    expect(lit.memoryLength).toBe(0);
    expect(lit.encoded).toBe('"\\"\\""');
    expect(lit.encodedLength).toBe(6);
    expect(lit.decodeDelta).toBe(2);
    expect(lit.encodeDelta).toBe(4);
    expect(lit.escapeCount).toBe(0);
    expect(lit.tokens.map((t) => t.kind)).toEqual(['quote', 'quote']);
  });

  it('parses plain alphabetic literals', () => {
    const lit = StringLiteral.parse('"abc"');
    expect(lit.codeLength).toBe(5);
    expect(lit.memoryLength).toBe(3);
    expect(lit.encoded).toBe('"\\"abc\\""');
    expect(lit.encodedLength).toBe(9);
    expect(lit.decodeDelta).toBe(2);
    expect(lit.encodeDelta).toBe(4);
    expect(lit.escapeCount).toBe(0);
    expect(lit.tokens.map((t) => t.decodedDisplay).join('')).toBe('abc');
  });

  it('parses escaped quotes and escaped backslashes', () => {
    const quoted = StringLiteral.parse('"aaa\\"aaa"');
    expect(quoted.codeLength).toBe(10);
    expect(quoted.memoryLength).toBe(7);
    expect(quoted.encoded).toBe('"\\"aaa\\\\\\"aaa\\""');
    expect(quoted.encodedLength).toBe(16);
    expect(quoted.decodeDelta).toBe(3);
    expect(quoted.encodeDelta).toBe(6);
    expect(quoted.escapeCount).toBe(1);

    const slashed = StringLiteral.parse('"a\\\\b"');
    expect(slashed.codeLength).toBe(6);
    expect(slashed.memoryLength).toBe(3);
    expect(slashed.encoded).toBe('"\\"a\\\\\\\\b\\""');
    expect(slashed.encodedLength).toBe(12);
    expect(slashed.escapeCount).toBe(1);
    expect(slashed.tokens.map((t) => t.decodedDisplay).join('')).toBe('a\\b');
  });

  it('parses printable and non-printable hex escapes', () => {
    const printable = StringLiteral.parse('"\\x27"');
    expect(printable.codeLength).toBe(6);
    expect(printable.memoryLength).toBe(1);
    expect(printable.encoded).toBe('"\\"\\\\x27\\""');
    expect(printable.encodedLength).toBe(11);
    expect(printable.decodeDelta).toBe(5);
    expect(printable.encodeDelta).toBe(5);
    expect(printable.escapeCount).toBe(1);
    expect(printable.tokens[1]?.decodedDisplay).toBe("'");

    const control = StringLiteral.parse('"\\x01\\x7F\\xFF"');
    expect(control.codeLength).toBe(14);
    expect(control.memoryLength).toBe(3);
    expect(control.escapeCount).toBe(3);
    expect(control.tokens.slice(1, 4).map((t) => t.decodedDisplay)).toEqual(['·', '·', '·']);
  });

  it('freezes literal and token array', () => {
    const lit = StringLiteral.parse('"a"');
    expect(Object.isFrozen(lit)).toBe(true);
    expect(Object.isFrozen(lit.tokens)).toBe(true);
    expect(Object.isFrozen(lit.tokens[0])).toBe(true);
  });

  it('rejects unquoted, single-quote, or unescaped-quote lines', () => {
    expect(() => StringLiteral.parse('abc')).toThrow(/wrapped in double quotes/i);
    expect(() => StringLiteral.parse('"')).toThrow(/wrapped in double quotes/i);
    expect(() => StringLiteral.parse('"abc')).toThrow(/wrapped in double quotes/i);
    expect(() => StringLiteral.parse('abc"')).toThrow(/wrapped in double quotes/i);
    expect(() => StringLiteral.parse('"a"b"')).toThrow(/unescaped quote/i);
  });

  it('rejects truncated, invalid hex, and unsupported escape sequences', () => {
    expect(() => StringLiteral.parse('"\\"')).toThrow(/truncated escape/i);
    expect(() => StringLiteral.parse('"abc\\"')).toThrow(/truncated escape/i);
    expect(() => StringLiteral.parse('"\\n"')).toThrow(/unsupported escape/i);
    expect(() => StringLiteral.parse('"\\x2"')).toThrow(/invalid hex escape/i);
    expect(() => StringLiteral.parse('"\\x2g"')).toThrow(/invalid hex escape/i);
  });
});

describe('parseStringLiterals', () => {
  it('trims lines, ignores blank lines, and freezes output', () => {
    const literals = parseStringLiterals('  "" \n\n  "abc"  \r\n  "\\x27" ');
    expect(literals).toHaveLength(3);
    expect(Object.isFrozen(literals)).toBe(true);
    expect(literals.map((l) => l.decodeDelta)).toEqual([2, 2, 5]);
  });

  it('rejects empty or whitespace-only inputs', () => {
    expect(() => parseStringLiterals('')).toThrow(/at least one string literal/i);
    expect(() => parseStringLiterals('   \n\t\n  ')).toThrow(/at least one string literal/i);
  });
});
