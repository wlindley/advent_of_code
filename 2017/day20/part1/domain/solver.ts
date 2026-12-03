import { LONG_TERM_CLOSEST_POLICY, ParticleSwarmSolver } from '../../shared';

/** Part 1 solver: finds the particle staying closest to `<0,0,0>` in the long term. */
export const solver = new ParticleSwarmSolver(LONG_TERM_CLOSEST_POLICY);
