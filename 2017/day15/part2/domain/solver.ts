import { DuelingGeneratorsSolver, PICKY_JUDGE_POLICY } from '../../shared';

/** Part 2 solver counting 16-bit matches across 5,000,000 filtered generator pairs (A % 4 === 0, B % 8 === 0). */
export const solver = new DuelingGeneratorsSolver(PICKY_JUDGE_POLICY);
