export const DEFAULT_MAX_TRACE_STEPS = 48;

export type SwarmMode = 'closest' | 'survivors';

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface Particle {
  readonly id: number;
  readonly p: Vec3;
  readonly v: Vec3;
  readonly a: Vec3;
}

export interface SwarmPointSnapshot {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly alive: boolean;
  readonly collidedNow: boolean;
}

export interface SwarmTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: SwarmMode;
  readonly tick: number;
  readonly focusParticleId: number;
  readonly aliveCount: number;
  readonly destroyedNow: number;
  readonly particles: readonly SwarmPointSnapshot[];
  readonly summary: string;
}
