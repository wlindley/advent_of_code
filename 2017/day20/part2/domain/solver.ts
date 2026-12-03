import { ParticleSwarmSolver, SURVIVORS_POLICY } from '../../shared';

/** Part 2 solver eliminating simultaneous exact-position collisions and counting surviving particles. */
export const solver = new ParticleSwarmSolver(SURVIVORS_POLICY);
