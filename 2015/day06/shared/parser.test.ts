import { describe, expect, it } from 'vitest';
import { parseLightInstructions } from './parser';
import { GRID_SIZE } from './types';

describe('parseLightInstructions', () => {
  it('parses turn on, turn off, and toggle while skipping blank lines', () => {
    const raw = [
      '',
      '  turn on 0,0 through 999,999  ',
      'toggle 0,0 through 999,0',
      '',
      'turn off 499,499 through 500,500',
    ].join('\n');

    const parsed = parseLightInstructions(raw);
    expect(Object.isFrozen(parsed)).toBe(true);
    expect(Object.isFrozen(parsed.instructions)).toBe(true);
    expect(parsed.instructions).toHaveLength(3);
    expect(parsed.instructions[0]).toEqual({
      action: 'on',
      x1: 0,
      y1: 0,
      x2: GRID_SIZE - 1,
      y2: GRID_SIZE - 1,
      text: 'turn on 0,0 through 999,999',
    });
    expect(Object.isFrozen(parsed.instructions[0])).toBe(true);
    expect(parsed.instructions[1]?.action).toBe('toggle');
    expect(parsed.instructions[2]?.action).toBe('off');
  });

  it('accepts single-cell boundary coordinates', () => {
    const parsed = parseLightInstructions('turn on 999,999 through 999,999');
    expect(parsed.instructions[0]).toMatchObject({ x1: 999, y1: 999, x2: 999, y2: 999 });
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseLightInstructions('')).toThrow(/empty/i);
    expect(() => parseLightInstructions('   \n  \n')).toThrow(/empty/i);
  });

  it('rejects malformed instruction lines', () => {
    expect(() => parseLightInstructions('turn left 0,0 through 1,1')).toThrow(/invalid/i);
    expect(() => parseLightInstructions('turn on 0,0 to 1,1')).toThrow(/invalid/i);
    expect(() => parseLightInstructions('turn on -1,0 through 1,1')).toThrow(/invalid/i);
    expect(() => parseLightInstructions('turn on 0,0 through 1,1 extra')).toThrow(/invalid/i);
  });

  it('rejects inverted x or y ranges', () => {
    expect(() => parseLightInstructions('turn on 5,0 through 4,0')).toThrow(/range/i);
    expect(() => parseLightInstructions('turn off 0,5 through 0,4')).toThrow(/range/i);
  });

  it('rejects coordinates >= GRID_SIZE', () => {
    expect(() => parseLightInstructions('toggle 0,0 through 1000,5')).toThrow(/bounds/i);
    expect(() => parseLightInstructions('toggle 0,0 through 5,1000')).toThrow(/bounds/i);
  });
});
