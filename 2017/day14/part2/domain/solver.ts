import { DiskDefragSolver, REGION_COUNT_POLICY } from '../../shared';

/** Part 2 solver counting 4-connected contiguous used regions across the 128x128 disk. */
export const solver = new DiskDefragSolver(REGION_COUNT_POLICY);
