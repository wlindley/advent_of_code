import { describe, expect, it } from 'vitest';
import { WaypointProgram } from './program';

describe('WaypointProgram', () => {
  it('parses trimmed instruction strings into a frozen immutable sequence', () => {
    const program = WaypointProgram.parse('  obbvb\n');
    expect(Object.isFrozen(program)).toBe(true);
    expect(Object.isFrozen(program.instructions)).toBe(true);
    expect(program.length).toBe(5);
    expect(program.instructions).toEqual(['o', 'b', 'b', 'v', 'b']);
  });

  it('rejects empty inputs and invalid waypoint characters with SyntaxError', () => {
    expect(() => WaypointProgram.parse('')).toThrow(SyntaxError);
    expect(() => WaypointProgram.parse('   \n\t  ')).toThrow(SyntaxError);
    expect(() => WaypointProgram.parse('obxvb')).toThrow(SyntaxError);
    expect(() => WaypointProgram.parse('ob vb')).toThrow(SyntaxError);
  });
});
