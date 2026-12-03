import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseParticles } from './parser';
import { findLongTermClosest, positionAtTick, resolveCollisions } from './physics';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type Particle,
  type SwarmMode,
  type SwarmPointSnapshot,
  type SwarmTraceFrame,
} from './types';

const CLOSEST_TRACE_HORIZON = 24;

export interface SwarmPolicy {
  readonly mode: SwarmMode;
  solve(particles: readonly Particle[]): number;
  trace(particles: readonly Particle[], limit: number): readonly SwarmTraceFrame[];
}

function snapshotClosest(pt: Particle, tick: number): SwarmPointSnapshot {
  const pos = positionAtTick(pt, tick);
  return { id: pt.id, x: pos.x, y: pos.y, z: pos.z, alive: true, collidedNow: false };
}

function buildClosestTrace(particles: readonly Particle[], limit: number): readonly SwarmTraceFrame[] {
  const winnerId = findLongTermClosest(particles);
  const ticks = sampleTraceIndices(CLOSEST_TRACE_HORIZON + 1, limit);
  return ticks.map((tick, idx) => ({
    step: idx + 1,
    totalSteps: ticks.length,
    mode: 'closest',
    tick,
    focusParticleId: winnerId,
    aliveCount: particles.length,
    destroyedNow: 0,
    particles: particles.map((pt) => snapshotClosest(pt, tick)),
    summary: `Tick ${tick}: tracking ${particles.length} particles; asymptotic winner #${winnerId}`,
  }));
}

function buildSurvivorsFrame(
  particles: readonly Particle[],
  destroyedAtTick: ReadonlyMap<number, number>,
  survivors: number,
  tick: number,
  prevTick: number,
  step: number,
  totalSteps: number,
): SwarmTraceFrame {
  let aliveCount = 0;
  let destroyedNow = 0;
  const snapshots = particles.map((pt) => {
    const deadAt = destroyedAtTick.get(pt.id);
    const alive = deadAt === undefined || deadAt > tick;
    const collidedNow = deadAt !== undefined && deadAt > prevTick && deadAt <= tick;
    if (alive) aliveCount += 1;
    if (collidedNow) destroyedNow += 1;
    const pos = positionAtTick(pt, alive ? tick : deadAt!);
    return { id: pt.id, x: pos.x, y: pos.y, z: pos.z, alive, collidedNow };
  });
  return {
    step,
    totalSteps,
    mode: 'survivors',
    tick,
    focusParticleId: -1,
    aliveCount,
    destroyedNow,
    particles: snapshots,
    summary: `Tick ${tick}: ${aliveCount}/${particles.length} alive (${destroyedNow} destroyed, ${survivors} final survivors)`,
  };
}

function buildSurvivorsTrace(particles: readonly Particle[], limit: number): readonly SwarmTraceFrame[] {
  const { survivors, destroyedAtTick, lastCollisionTick } = resolveCollisions(particles);
  const horizon = Math.max(10, lastCollisionTick + 2);
  const ticks = sampleTraceIndices(horizon + 1, limit);
  return ticks.map((tick, idx) =>
    buildSurvivorsFrame(
      particles,
      destroyedAtTick,
      survivors,
      tick,
      idx === 0 ? -1 : ticks[idx - 1]!,
      idx + 1,
      ticks.length,
    ),
  );
}

export const LONG_TERM_CLOSEST_POLICY: SwarmPolicy = {
  mode: 'closest',
  solve: findLongTermClosest,
  trace: buildClosestTrace,
};

export const SURVIVORS_POLICY: SwarmPolicy = {
  mode: 'survivors',
  solve: (particles) => resolveCollisions(particles).survivors,
  trace: buildSurvivorsTrace,
};

/** Configurable AoC 2017 Day 20 particle swarm solver parameterized by `SwarmPolicy`. */
export class ParticleSwarmSolver
  implements PuzzleSolver<readonly Particle[], number, SwarmTraceFrame>
{
  private readonly policy: SwarmPolicy;

  constructor(policy: SwarmPolicy) {
    this.policy = policy;
  }

  get mode(): SwarmMode {
    return this.policy.mode;
  }

  parse(raw: string): readonly Particle[] {
    return parseParticles(raw);
  }

  solve(particles: readonly Particle[]): number {
    return this.policy.solve(particles);
  }

  trace(particles: readonly Particle[], options?: TraceOptions): readonly SwarmTraceFrame[] {
    const requested = options === undefined ? undefined : options.maxSteps;
    const limit = validateMaxSteps(requested, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(particles, limit);
  }
}
