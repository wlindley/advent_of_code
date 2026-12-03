import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE = [
  'qzmt-zixmtkozy-ivhz-343[zimth]',
  'totally-real-room-200[decoy]',
  'mnqsgonkd-naidbs-rsnqzfd-27[ndsqa]',
].join('\n');

describe('2016 Day 4 Part 2 solver', () => {
  it('decrypts real rooms and locates northpole object storage sector ID', () => {
    expect(executeSolver(solver, EXAMPLE).answer).toBe(27);
  });

  it('uses decrypt mode, rejects missing target room, and preserves match in trace', () => {
    expect(solver.mode).toBe('decrypt');
    expect(() => executeSolver(solver, 'qzmt-zixmtkozy-ivhz-343[zimth]')).toThrow();
    const rooms = solver.parse(EXAMPLE);
    const frames = solver.trace(rooms, { maxSteps: 2 });
    expect(frames.some((frame) => frame.isMatch && frame.room.sectorId === 27)).toBe(true);
  });
});
