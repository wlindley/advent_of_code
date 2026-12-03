import { AMBIGUOUS_SAMPLES_POLICY, ChronalClassificationSolver } from '../../shared';

/** Part 1 solver counting Before/Instruction/After samples compatible with >= 3 opcodes. */
export const solver = new ChronalClassificationSolver(AMBIGUOUS_SAMPLES_POLICY);
