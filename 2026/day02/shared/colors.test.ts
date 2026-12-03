import { describe, expect, it } from 'vitest';
import {
  isWaypointColor,
  parseWaypointColor,
  WAYPOINT_COLOR_META,
  WAYPOINT_COLORS,
} from './colors';

describe('waypoint colors', () => {
  it('defines the frozen canonical 6-color rainbow palette and metadata', () => {
    expect(WAYPOINT_COLORS).toEqual(['r', 'o', 'y', 'g', 'b', 'v']);
    expect(Object.isFrozen(WAYPOINT_COLORS)).toBe(true);
    expect(Object.isFrozen(WAYPOINT_COLOR_META)).toBe(true);

    for (const color of WAYPOINT_COLORS) {
      const meta = WAYPOINT_COLOR_META[color];
      expect(Object.isFrozen(meta)).toBe(true);
      expect(meta.code).toBe(color);
      expect(meta.name.length).toBeGreaterThan(0);
      expect(meta.hex).toMatch(/^#[0-9a-f]{6}$/i);
      expect(meta.textHex).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('validates waypoint color codes safely against Object.prototype keys', () => {
    for (const color of WAYPOINT_COLORS) {
      expect(isWaypointColor(color)).toBe(true);
    }
    expect(isWaypointColor('x')).toBe(false);
    expect(isWaypointColor('')).toBe(false);
    expect(isWaypointColor('R')).toBe(false);
    expect(isWaypointColor('toString')).toBe(false);
    expect(isWaypointColor('constructor')).toBe(false);
    expect(isWaypointColor('__proto__')).toBe(false);
  });

  it('parses valid waypoint colors and throws SyntaxError on invalid characters', () => {
    expect(parseWaypointColor('r', 0)).toBe('r');
    expect(parseWaypointColor('v', 4)).toBe('v');

    expect(() => parseWaypointColor('z', 3)).toThrow(SyntaxError);
    expect(() => parseWaypointColor('z', 3)).toThrow(/index 3/);
  });
});
