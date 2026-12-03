import { createDecryptedSearchPolicy, RoomSecuritySolver } from '../../shared';

/** AoC 2016 Day 4 Part 2 solver locating the North Pole object storage room. */
export const solver = new RoomSecuritySolver(
  createDecryptedSearchPolicy('northpole object storage'),
);
