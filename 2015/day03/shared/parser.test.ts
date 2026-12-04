import { describe, expect, it } from 'vitest';
import { parseDeliveryMoves } from './parser';

describe('parseDeliveryMoves', () => {
  it('trims outer whitespace and returns a frozen DeliveryInput', () => {
    const parsed = parseDeliveryMoves('  ^>v< \n');
    expect(parsed).toEqual({ moves: '^>v<' });
    expect(Object.isFrozen(parsed)).toBe(true);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseDeliveryMoves('')).toThrow(/empty/i);
    expect(() => parseDeliveryMoves('   \n\t ')).toThrow(/empty/i);
  });

  it.each(['^>x<', '^> v<', 'abc', '^1v'])(
    'rejects invalid move sequence %j',
    (raw) => {
      expect(() => parseDeliveryMoves(raw)).toThrow(/invalid/i);
    },
  );
});
