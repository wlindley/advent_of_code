import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import type { IntcodeProgram } from '../../shared/intcode';
import {
  captureQueueDepths, countPendingInputs, createNicNodes, hasRunningNic, pollIdleNics,
  type NicNode,
} from './nicCluster';
import {
  DEFAULT_NIC_STEP_LIMIT, IDLE_CONFIRM_ROUNDS, NAT_ADDRESS, NETWORK_SIZE,
  type NetworkPacket, type NetworkPhase, type NetworkPolicy,
  type NetworkSimulationOptions, type NetworkSimulationResult, type NetworkTraceFrame,
} from './types';

interface NetworkState {
  readonly nodes: readonly NicNode[];
  readonly frames: NetworkTraceFrame[];
  readonly recordTrace: boolean;
  roundPackets: NetworkPacket[];
  natPacket: NetworkPacket | null;
  lastDeliveredY: bigint | null;
  natDeliveries: number;
  totalPacketsSent: number;
  idleStreak: number;
}

function buildFrame(
  state: NetworkState, round: number, phase: NetworkPhase, deliveredY: bigint | null,
): NetworkTraceFrame {
  return Object.freeze({
    round,
    phase,
    packetsSentThisRound: Object.freeze([...state.roundPackets]),
    queueDepths: captureQueueDepths(state.nodes),
    natPacket: state.natPacket,
    natDeliveries: state.natDeliveries,
    deliveredY,
    totalPacketsSent: state.totalPacketsSent,
  });
}

function recordFrame(
  state: NetworkState, round: number, phase: NetworkPhase, deliveredY: bigint | null,
): void {
  if (state.recordTrace) state.frames.push(buildFrame(state, round, phase, deliveredY));
}

function routePacket(
  state: NetworkState, policy: NetworkPolicy, from: number, dest: bigint, x: bigint, y: bigint,
): bigint | null {
  if (dest === NAT_ADDRESS) {
    const packet: NetworkPacket = Object.freeze({ from, to: Number(NAT_ADDRESS), x, y });
    state.natPacket = packet;
    state.roundPackets.push(packet);
    state.totalPacketsSent += 1;
    return policy.onNatPacket(packet);
  }
  if (dest < 0n || dest >= BigInt(NETWORK_SIZE)) {
    throw new RangeError(`Invalid packet destination ${dest} from NIC ${from}`);
  }
  const target = Number(dest);
  const packet: NetworkPacket = Object.freeze({ from, to: target, x, y });
  state.nodes[target]!.machine.pushInput(x);
  state.nodes[target]!.machine.pushInput(y);
  state.roundPackets.push(packet);
  state.totalPacketsSent += 1;
  return null;
}

function drainNicOutputs(node: NicNode, state: NetworkState, policy: NetworkPolicy): bigint | null {
  while (node.io.pendingOutputCount >= 3) {
    const dest = node.io.takeOutput()!;
    const x = node.io.takeOutput()!;
    const y = node.io.takeOutput()!;
    const answer = routePacket(state, policy, node.address, dest, x, y);
    if (answer !== null) return answer;
  }
  if (node.machine.status === 'halted' && node.io.pendingOutputCount > 0) {
    throw new RangeError(`NIC ${node.address} halted with truncated packet output`);
  }
  return null;
}

function runReadyNics(state: NetworkState, policy: NetworkPolicy): bigint | null {
  for (const node of state.nodes) {
    if (node.machine.status !== 'running') continue;
    node.machine.run(DEFAULT_NIC_STEP_LIMIT);
    const answer = drainNicOutputs(node, state, policy);
    if (answer !== null) return answer;
  }
  return null;
}

function handleNatIdle(state: NetworkState, policy: NetworkPolicy, round: number): bigint | null {
  if (state.natPacket === null) {
    throw new RangeError('Network became idle before any packet reached NAT 255');
  }
  const packet = state.natPacket;
  state.nodes[0]!.machine.pushInput(packet.x);
  state.nodes[0]!.machine.pushInput(packet.y);
  state.natDeliveries += 1;
  state.idleStreak = 0;
  const answer = policy.onNatWakeup(packet, state.lastDeliveredY);
  if (answer !== null) return answer;
  state.lastDeliveredY = packet.y;
  recordFrame(state, round, 'idle-nat', packet.y);
  return null;
}

function runRound(state: NetworkState, policy: NetworkPolicy, round: number): bigint | null {
  state.roundPackets = [];
  const initialAnswer = runReadyNics(state, policy);
  if (initialAnswer !== null) return initialAnswer;
  if (!hasRunningNic(state.nodes)) {
    pollIdleNics(state.nodes);
    const polledAnswer = runReadyNics(state, policy);
    if (polledAnswer !== null) return polledAnswer;
  }
  const isIdle = state.roundPackets.length === 0 && countPendingInputs(state.nodes) === 0;
  state.idleStreak = isIdle ? state.idleStreak + 1 : 0;
  if (state.idleStreak >= IDLE_CONFIRM_ROUNDS) return handleNatIdle(state, policy, round);
  recordFrame(state, round, 'route', null);
  return null;
}

function sampleFrames(
  frames: readonly NetworkTraceFrame[], maxTraceSteps: number,
): readonly NetworkTraceFrame[] {
  if (frames.length <= maxTraceSteps) return Object.freeze([...frames]);
  const indices = sampleTraceIndices(frames.length, maxTraceSteps);
  const sampled: NetworkTraceFrame[] = [];
  for (const idx of indices) sampled.push(frames[idx]!);
  return Object.freeze(sampled);
}

function finishSimulation(
  state: NetworkState, round: number, answer: bigint, maxTraceSteps: number,
): NetworkSimulationResult {
  recordFrame(state, round, 'done', answer);
  return {
    answer,
    frames: state.recordTrace ? sampleFrames(state.frames, maxTraceSteps) : Object.freeze([]),
  };
}

/** Simulates 50 networked Intcode NICs with NAT (255) idle fallback under a given policy. */
export function simulateNetwork(
  program: IntcodeProgram, policy: NetworkPolicy, options: NetworkSimulationOptions,
): NetworkSimulationResult {
  const maxRounds = validateMaxSteps(options.maxRounds, options.maxRounds);
  const maxTraceSteps = validateMaxSteps(options.maxTraceSteps, options.maxTraceSteps);
  const state: NetworkState = {
    nodes: createNicNodes(program),
    frames: [],
    recordTrace: options.recordTrace,
    roundPackets: [],
    natPacket: null,
    lastDeliveredY: null,
    natDeliveries: 0,
    totalPacketsSent: 0,
    idleStreak: 0,
  };
  recordFrame(state, 0, 'boot', null);
  for (let round = 1; round <= maxRounds; round += 1) {
    const answer = runRound(state, policy, round);
    if (answer !== null) return finishSimulation(state, round, answer, maxTraceSteps);
  }
  throw new RangeError(`Network simulation exceeded maxRounds (${maxRounds})`);
}
