/** Total number of networked Intcode computers (addresses 0..49). */
export const NETWORK_SIZE = 50;

/** Reserved NAT address receiving idle-fallback packets. */
export const NAT_ADDRESS = 255n;

/** Value fed to waiting NICs when no packets are queued. */
export const IDLE_POLL_VALUE = -1n;

/** Safety cap on simulation rounds before aborting. */
export const DEFAULT_MAX_ROUNDS = 5_000;

/** Per-round Intcode step cap for a single NIC burst. */
export const DEFAULT_NIC_STEP_LIMIT = 2_000_000;

/** Default upper bound on sampled visualization trace frames. */
export const DEFAULT_MAX_TRACE_STEPS = 120;

/** Consecutive empty rounds required to confirm network idle. */
export const IDLE_CONFIRM_ROUNDS = 2;

/** Simulation lifecycle phase recorded on a trace frame. */
export type NetworkPhase = 'boot' | 'route' | 'idle-nat' | 'done';

/** Immutable packet routed between NICs or to the NAT device. */
export interface NetworkPacket {
  readonly from: number;
  readonly to: number;
  readonly x: bigint;
  readonly y: bigint;
}

/** Snapshot of one network round for playback visualization. */
export interface NetworkTraceFrame {
  readonly round: number;
  readonly phase: NetworkPhase;
  readonly packetsSentThisRound: readonly NetworkPacket[];
  readonly queueDepths: readonly number[];
  readonly natPacket: NetworkPacket | null;
  readonly natDeliveries: number;
  readonly deliveredY: bigint | null;
  readonly totalPacketsSent: number;
}

/** Strategy distinguishing Part 1 (first NAT Y) and Part 2 (repeated NAT Y). */
export interface NetworkPolicy {
  readonly id: 'first-nat' | 'repeated-nat';
  readonly label: string;
  onNatPacket(packet: NetworkPacket): bigint | null;
  onNatWakeup(packet: NetworkPacket, lastDeliveredY: bigint | null): bigint | null;
}

/** Execution options for `simulateNetwork`. */
export interface NetworkSimulationOptions {
  readonly maxRounds: number;
  readonly maxTraceSteps: number;
  readonly recordTrace: boolean;
}

/** Output of `simulateNetwork` containing the answer and optional sampled trace. */
export interface NetworkSimulationResult {
  readonly answer: bigint;
  readonly frames: readonly NetworkTraceFrame[];
}
