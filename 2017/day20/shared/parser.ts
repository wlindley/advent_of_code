import type { Particle, Vec3 } from './types';

const VEC3_PATTERN = '<\\s*(-?\\d+)\\s*,\\s*(-?\\d+)\\s*,\\s*(-?\\d+)\\s*>';
const PARTICLE_RE = new RegExp(
  `^p=${VEC3_PATTERN}\\s*,\\s*v=${VEC3_PATTERN}\\s*,\\s*a=${VEC3_PATTERN}$`,
);

function freezeVec3(x: string, y: string, z: string): Vec3 {
  return Object.freeze({ x: Number(x), y: Number(y), z: Number(z) });
}

function parseParticleLine(line: string, index: number): Particle {
  const match = PARTICLE_RE.exec(line);
  if (match === null) {
    throw new Error(`Invalid particle specification on line ${index + 1}: "${line}"`);
  }
  return Object.freeze({
    id: index,
    p: freezeVec3(match[1]!, match[2]!, match[3]!),
    v: freezeVec3(match[4]!, match[5]!, match[6]!),
    a: freezeVec3(match[7]!, match[8]!, match[9]!),
  });
}

/** Parses `p=<x,y,z>, v=<vx,vy,vz>, a=<ax,ay,az>` particle lines into frozen `Particle` records. */
export function parseParticles(raw: string): readonly Particle[] {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new Error('Particle input must not be empty');
  }
  return Object.freeze(lines.map(parseParticleLine));
}
