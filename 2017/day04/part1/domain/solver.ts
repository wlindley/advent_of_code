import { EXACT_WORD_POLICY, PassphraseSolver } from '../../shared';

/** AoC 2017 Day 4 Part 1 solver requiring all words in a passphrase to be distinct. */
export const solver = new PassphraseSolver(EXACT_WORD_POLICY);
