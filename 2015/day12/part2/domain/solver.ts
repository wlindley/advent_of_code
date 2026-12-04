import { AccountingLedgerSolver, IGNORE_RED_OBJECTS_POLICY } from '../../shared';

/** Solver for AoC 2015 Day 12 Part 2: sum all numbers while pruning any object containing value "red". */
export const solver = new AccountingLedgerSolver(IGNORE_RED_OBJECTS_POLICY);
