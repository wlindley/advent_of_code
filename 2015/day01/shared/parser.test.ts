import { describe, expect, it } from 'vitest';
import { parseElevatorInstructions } from './parser';

describe('parseElevatorInstructions', () => {
  it('trims surrounding whitespace and returns a frozen ElevatorInput', () => {
    const parsed = parseElevatorInstructions('  (())\n\t ');
    expect(parsed).toEqual({ instructions: '(())' });
    expect(Object.isFrozen(parsed)).toBe(true);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseElevatorInstructions('')).toThrow(/empty/i);
    expect(() => parseElevatorInstructions('   \n\t  ')).toThrow(/empty/i);
  });

  it('rejects any character other than "(" or ")"', () => {
    expect(() => parseElevatorInstructions('(a)')).toThrow(/invalid/i);
    expect(() => parseElevatorInstructions('(()\n())')).toThrow(/invalid/i);
    expect(() => parseElevatorInstructions('() ()')).toThrow(/invalid/i);
  });
});
