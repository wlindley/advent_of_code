import {
  CursorIoChannel,
  IntcodeMachine,
  type CompleteParameterMode,
  type IntcodeProgram,
} from '../../shared/intcode';
import { IDLE_POLL_VALUE, NETWORK_SIZE } from './types';

/** One networked Intcode NIC node paired with its cursor I/O channel. */
export interface NicNode {
  readonly address: number;
  readonly io: CursorIoChannel;
  readonly machine: IntcodeMachine<CompleteParameterMode>;
}

/** Instantiates all 50 NIC nodes and seeds each input queue with its network address. */
export function createNicNodes(program: IntcodeProgram): readonly NicNode[] {
  const nodes: NicNode[] = [];
  for (let i = 0; i < NETWORK_SIZE; i += 1) {
    const io = new CursorIoChannel();
    const machine = IntcodeMachine.fromCompleteProgram(program, { io });
    machine.pushInput(BigInt(i));
    nodes.push({ address: i, io, machine });
  }
  return Object.freeze(nodes);
}

/** Snapshots current pending input queue depth across all 50 NICs. */
export function captureQueueDepths(nodes: readonly NicNode[]): readonly number[] {
  const depths: number[] = [];
  for (const node of nodes) depths.push(node.machine.pendingInputCount);
  return Object.freeze(depths);
}

/** Returns true if any NIC currently has status `'running'`. */
export function hasRunningNic(nodes: readonly NicNode[]): boolean {
  for (const node of nodes) {
    if (node.machine.status === 'running') return true;
  }
  return false;
}

/** Feeds `-1` to every NIC currently waiting on an empty input queue. */
export function pollIdleNics(nodes: readonly NicNode[]): void {
  for (const node of nodes) {
    if (node.machine.status === 'waiting-input') node.machine.pushInput(IDLE_POLL_VALUE);
  }
}

/** Counts total queued inputs across all non-halted NICs. */
export function countPendingInputs(nodes: readonly NicNode[]): number {
  let total = 0;
  for (const node of nodes) {
    if (node.machine.status !== 'halted') total += node.machine.pendingInputCount;
  }
  return total;
}
