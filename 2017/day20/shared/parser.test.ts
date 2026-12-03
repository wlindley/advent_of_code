import { describe, expect, it } from 'vitest';
import { parseParticles } from './parser';

describe('parseParticles', () => {
  it('parses particles with optional whitespace and negative coordinates', () => {
    const raw = [
      'p=< 3,0,0>, v=< 2,0,0>, a=<-1,0,0>',
      'p=< 4, 0, -5>, v=< 0, 1, 2>, a=<-2, 0, 3>',
      '',
    ].join('\r\n');

    const particles = parseParticles(raw);
    expect(particles).toHaveLength(2);
    expect(particles[0]).toEqual({
      id: 0,
      p: { x: 3, y: 0, z: 0 },
      v: { x: 2, y: 0, z: 0 },
      a: { x: -1, y: 0, z: 0 },
    });
    expect(particles[1]).toEqual({
      id: 1,
      p: { x: 4, y: 0, z: -5 },
      v: { x: 0, y: 1, z: 2 },
      a: { x: -2, y: 0, z: 3 },
    });
    expect(Object.isFrozen(particles)).toBe(true);
    expect(Object.isFrozen(particles[0])).toBe(true);
    expect(Object.isFrozen(particles[0]!.p)).toBe(true);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseParticles('')).toThrow(/empty/i);
    expect(() => parseParticles('   \n \t\r\n  ')).toThrow(/empty/i);
  });

  it('rejects malformed particle lines with line numbers', () => {
    expect(() => parseParticles('p=<1,2,3>, v=<4,5,6>')).toThrow(/line 1/i);
    expect(() => parseParticles('p=<1,2,3>, v=<4,5,6>, a=<7,8,x>')).toThrow(/line 1/i);
    expect(() =>
      parseParticles('p=<1,2,3>, v=<4,5,6>, a=<7,8,9>\nbad line'),
    ).toThrow(/line 2/i);
  });
});
