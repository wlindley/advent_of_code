import { describe, expect, it } from 'vitest';
import {
  LONG_TERM_CLOSEST_POLICY,
  ParticleSwarmSolver,
  SURVIVORS_POLICY,
} from './solver';
import { DEFAULT_MAX_TRACE_STEPS } from './types';

const PART1_EXAMPLE = [
  'p=< 3,0,0>, v=< 2,0,0>, a=<-1,0,0>',
  'p=< 4,0,0>, v=< 0,0,0>, a=<-2,0,0>',
].join('\n');

const PART2_EXAMPLE = [
  'p=<-6,0,0>, v=< 3,0,0>, a=< 0,0,0>',
  'p=<-4,0,0>, v=< 2,0,0>, a=< 0,0,0>',
  'p=<-2,0,0>, v=< 1,0,0>, a=< 0,0,0>',
  'p=< 3,0,0>, v=<-1,0,0>, a=< 0,0,0>',
].join('\n');

describe('ParticleSwarmSolver', () => {
  it('solves and traces LONG_TERM_CLOSEST_POLICY with default and custom maxSteps', () => {
    const solver = new ParticleSwarmSolver(LONG_TERM_CLOSEST_POLICY);
    expect(solver.mode).toBe('closest');
    const parsed = solver.parse(PART1_EXAMPLE);
    expect(solver.solve(parsed)).toBe(0);

    const defaultFrames = solver.trace(parsed);
    expect(defaultFrames).toHaveLength(25);
    expect(defaultFrames[0]!.step).toBe(1);
    expect(defaultFrames[0]!.tick).toBe(0);
    expect(defaultFrames[0]!.focusParticleId).toBe(0);
    expect(defaultFrames[0]!.aliveCount).toBe(2);
    expect(defaultFrames[0]!.destroyedNow).toBe(0);

    const cappedFrames = solver.trace(parsed, { maxSteps: 6 });
    expect(cappedFrames).toHaveLength(6);
    expect(cappedFrames[5]!.step).toBe(6);
    expect(cappedFrames[5]!.totalSteps).toBe(6);
    expect(cappedFrames[5]!.tick).toBe(24);
  });

  it('solves and traces SURVIVORS_POLICY across collision ticks and sampled horizons', () => {
    const solver = new ParticleSwarmSolver(SURVIVORS_POLICY);
    expect(solver.mode).toBe('survivors');
    const parsed = solver.parse(PART2_EXAMPLE);
    expect(solver.solve(parsed)).toBe(1);

    const frames = solver.trace(parsed);
    expect(frames.length).toBeLessThanOrEqual(DEFAULT_MAX_TRACE_STEPS);
    const collisionFrame = frames.find((f) => f.tick === 2);
    expect(collisionFrame).toBeDefined();
    expect(collisionFrame!.destroyedNow).toBe(3);
    expect(collisionFrame!.aliveCount).toBe(1);
    expect(collisionFrame!.particles.filter((p) => p.collidedNow)).toHaveLength(3);
    expect(frames[frames.length - 1]!.aliveCount).toBe(1);

    const sampled = solver.trace(parsed, { maxSteps: 3 });
    expect(sampled).toHaveLength(3);
    expect(sampled.reduce((acc, f) => acc + f.destroyedNow, 0)).toBe(3);
  });

  it('rejects invalid maxSteps trace options', () => {
    const solver = new ParticleSwarmSolver(LONG_TERM_CLOSEST_POLICY);
    const parsed = solver.parse(PART1_EXAMPLE);
    expect(() => solver.trace(parsed, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => solver.trace(parsed, { maxSteps: 2.5 })).toThrow(RangeError);
  });
});
