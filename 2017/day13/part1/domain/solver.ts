import { IMMEDIATE_SEVERITY_POLICY, PacketScannersSolver } from '../../shared';

/** Part 1 solver computing total trip severity for an immediate departure (delay = 0). */
export const solver = new PacketScannersSolver(IMMEDIATE_SEVERITY_POLICY);
