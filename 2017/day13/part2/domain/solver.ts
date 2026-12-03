import { PacketScannersSolver, SAFE_DELAY_POLICY } from '../../shared';

/** Part 2 solver finding the smallest non-negative departure delay that avoids every scanner. */
export const solver = new PacketScannersSolver(SAFE_DELAY_POLICY);
