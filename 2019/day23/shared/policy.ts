import type { NetworkPacket, NetworkPolicy } from './types';

function firstNatPacket(packet: NetworkPacket): bigint {
  return packet.y;
}

function noWakeupStop(): null {
  return null;
}

function noPacketStop(): null {
  return null;
}

function repeatedNatWakeup(packet: NetworkPacket, lastDeliveredY: bigint | null): bigint | null {
  if (lastDeliveredY !== null && lastDeliveredY === packet.y) {
    return packet.y;
  }
  return null;
}

/** Part 1 policy: halt as soon as any packet is addressed to NAT (255). */
export const FIRST_NAT_Y_POLICY: NetworkPolicy = {
  id: 'first-nat',
  label: 'First NAT Y (Part 1)',
  onNatPacket: firstNatPacket,
  onNatWakeup: noWakeupStop,
};

/** Part 2 policy: halt when NAT delivers the same Y value to NIC 0 twice in a row. */
export const REPEATED_NAT_Y_POLICY: NetworkPolicy = {
  id: 'repeated-nat',
  label: 'Repeated NAT Y (Part 2)',
  onNatPacket: noPacketStop,
  onNatWakeup: repeatedNatWakeup,
};
