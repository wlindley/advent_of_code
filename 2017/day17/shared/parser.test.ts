import { describe, expect, it } from 'vitest';
import { parseSpinlockStep } from './parser';

describe('parseSpinlockStep', () => {
  it('parses a positive integer with surrounding whitespace into a frozen SpinlockInput', () => {
    const parsed = parseSpinlockStep('  366 \n');
    expect(parsed).toEqual({ stepSize: 366 });
    expect(Object.isFrozen(parsed)).toBe(true);
  });

  it('parses minimal positive integer 1', () => {
    expect(parseSpinlockStep('1')).toEqual({ stepSize: 1 });
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseSpinlockStep('')).toThrow();
    expect(() => parseSpinlockStep('   \n\t  ')).toThrow();
  });

  it('rejects zero, negative, non-integer, and multi-line inputs', () => {
    expect(() => parseSpinlockStep('0')).toThrow();
    expect(() => parseSpinlockStep('000')).toThrow();
    expect(() => parseSpinlockStep('-3')).toThrow();
    expect(() => parseSpinlockStep('3.5')).toThrow();
    expect(() => parseSpinlockStep('abc')).toThrow();
    expect(() => parseSpinlockStep('3\n4')).toThrow();
  });

  it('rejects integers above Number.MAX_SAFE_INTEGER', () => {
    expect(() => parseSpinlockStep('99999999999999999')).toThrow();
  });
});
