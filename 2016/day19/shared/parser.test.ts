import { describe, expect, it } from 'vitest';
import { parseElfCount } from './parser';

describe('parseElfCount', () => {
  it('parses valid positive safe integers and trims whitespace', () => {
    const small = parseElfCount('5');
    expect(small).toEqual({ elfCount: 5 });
    expect(Object.isFrozen(small)).toBe(true);

    expect(parseElfCount('  3014387\n')).toEqual({ elfCount: 3014387 });
    expect(parseElfCount('1')).toEqual({ elfCount: 1 });
    expect(parseElfCount('9007199254740991')).toEqual({ elfCount: Number.MAX_SAFE_INTEGER });
  });

  it('rejects empty or non-digit inputs', () => {
    expect(() => parseElfCount('')).toThrow();
    expect(() => parseElfCount('   \n\t ')).toThrow();
    expect(() => parseElfCount('abc')).toThrow();
    expect(() => parseElfCount('5.5')).toThrow();
    expect(() => parseElfCount('5 elves')).toThrow();
    expect(() => parseElfCount('+5')).toThrow();
  });

  it('rejects zero, negative, and unsafe integers', () => {
    expect(() => parseElfCount('0')).toThrow();
    expect(() => parseElfCount('000')).toThrow();
    expect(() => parseElfCount('-5')).toThrow();
    expect(() => parseElfCount('9007199254740992')).toThrow();
    expect(() => parseElfCount('99999999999999999999')).toThrow();
  });
});
