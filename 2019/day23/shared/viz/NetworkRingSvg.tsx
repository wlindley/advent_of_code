import { NETWORK_SIZE, type NetworkPacket, type NetworkTraceFrame } from '../index';

interface Point {
  readonly x: number;
  readonly y: number;
}

const CENTER: Point = { x: 270, y: 220 };
const RING_RADIUS = 172;
const MAX_DRAWN_PACKETS = 24;

function nodePosition(address: number): Point {
  if (address === 255) return CENTER;
  const angle = (address / NETWORK_SIZE) * Math.PI * 2 - Math.PI / 2;
  return {
    x: CENTER.x + RING_RADIUS * Math.cos(angle),
    y: CENTER.y + RING_RADIUS * Math.sin(angle),
  };
}

function buildArcPath(from: Point, to: Point): string {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const cx = (mx + CENTER.x) / 2;
  const cy = (my + CENTER.y) / 2;
  return `M ${from.x.toFixed(1)} ${from.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
}

function renderPacketArc(packet: NetworkPacket, index: number) {
  const from = nodePosition(packet.from);
  const to = nodePosition(packet.to);
  const color = packet.to === 255 ? 'var(--gold)' : 'var(--accent)';
  return (
    <path
      key={`${index}:${packet.from}->${packet.to}`}
      d={buildArcPath(from, to)}
      fill="none"
      stroke={color}
      strokeWidth={packet.to === 255 ? 2.2 : 1.4}
      strokeOpacity={0.85}
    />
  );
}

function renderNatWakeupArc(frame: NetworkTraceFrame) {
  if (frame.phase !== 'idle-nat' && !(frame.phase === 'done' && frame.natDeliveries > 0)) {
    return null;
  }
  const nic0 = nodePosition(0);
  return (
    <line
      x1={CENTER.x}
      y1={CENTER.y}
      x2={nic0.x}
      y2={nic0.y}
      stroke="var(--ok)"
      strokeWidth={2.5}
      strokeDasharray="6 3"
    />
  );
}

function collectActiveNodes(packets: readonly NetworkPacket[]): {
  readonly senders: ReadonlySet<number>;
  readonly receivers: ReadonlySet<number>;
} {
  const senders = new Set<number>();
  const receivers = new Set<number>();
  for (const packet of packets) {
    senders.add(packet.from);
    receivers.add(packet.to);
  }
  return { senders, receivers };
}

function renderNicNode(
  address: number,
  depth: number,
  senders: ReadonlySet<number>,
  receivers: ReadonlySet<number>,
) {
  const pos = nodePosition(address);
  const isSender = senders.has(address);
  const isReceiver = receivers.has(address);
  const fill = isSender
    ? 'var(--accent)'
    : isReceiver
      ? 'var(--ok)'
      : depth > 0
        ? 'var(--gold)'
        : 'var(--surface)';
  const textFill = isSender || isReceiver || depth > 0 ? 'var(--surface)' : 'var(--text)';
  const stroke = address === 0 ? 'var(--text)' : 'var(--border)';

  return (
    <g key={address}>
      <circle cx={pos.x} cy={pos.y} r={9.5} fill={fill} stroke={stroke} strokeWidth={address === 0 ? 1.8 : 1.1} />
      <text x={pos.x} y={pos.y + 3} textAnchor="middle" fill={textFill} fontSize={8} fontWeight={700}>
        {address}
      </text>
    </g>
  );
}

function renderNatHub(frame: NetworkTraceFrame) {
  const hasNat = frame.natPacket !== null;
  const stroke = frame.phase === 'done' ? 'var(--ok)' : hasNat ? 'var(--gold)' : 'var(--border)';
  const label = hasNat ? `Y=${String(frame.natPacket!.y)}` : 'empty';
  return (
    <g>
      <circle cx={CENTER.x} cy={CENTER.y} r={34} fill="var(--surface)" stroke={stroke} strokeWidth={2.4} />
      <text x={CENTER.x} y={CENTER.y - 4} textAnchor="middle" fill="var(--text)" fontSize={11} fontWeight={700}>
        NAT 255
      </text>
      <text x={CENTER.x} y={CENTER.y + 11} textAnchor="middle" fill={hasNat ? 'var(--gold)' : 'var(--muted)'} fontSize={9.5} fontWeight={600}>
        {label}
      </text>
    </g>
  );
}

/** Light-mode SVG ring diagram of the 50 NICs, central NAT 255 hub, and packet arcs. */
export function NetworkRingSvg({ frame }: { readonly frame: NetworkTraceFrame }) {
  const { senders, receivers } = collectActiveNodes(frame.packetsSentThisRound);
  const drawnPackets = frame.packetsSentThisRound.slice(0, MAX_DRAWN_PACKETS);
  const packetArcs = [];
  for (let i = 0; i < drawnPackets.length; i += 1) {
    packetArcs.push(renderPacketArc(drawnPackets[i]!, i));
  }
  const nicNodes = [];
  for (let i = 0; i < NETWORK_SIZE; i += 1) {
    nicNodes.push(renderNicNode(i, frame.queueDepths[i] ?? 0, senders, receivers));
  }

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: '8px', padding: '0.65rem', background: 'var(--surface)' }}>
      <svg
        viewBox="0 0 540 440"
        role="img"
        aria-label="50-NIC network ring and NAT 255 packet routing diagram"
        style={{ width: '100%', maxHeight: '420px', display: 'block', background: 'var(--bg)', borderRadius: '6px', border: '1px solid var(--border)' }}
      >
        <circle cx={CENTER.x} cy={CENTER.y} r={RING_RADIUS} fill="none" stroke="var(--border)" strokeDasharray="3 4" />
        {packetArcs}
        {renderNatWakeupArc(frame)}
        {nicNodes}
        {renderNatHub(frame)}
      </svg>
    </div>
  );
}
