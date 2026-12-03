import {
  HANDSHAKE_MODULUS,
  INITIAL_SUBJECT,
  type HandshakeKeys,
  type HandshakeTraceFrame,
} from '../../shared';

interface HandshakeDiagramSvgProps {
  readonly keys: HandshakeKeys;
  readonly frame: HandshakeTraceFrame;
}

const PHASE_LABELS: Record<HandshakeTraceFrame['phase'], string> = {
  baby: 'Phase 1 · Building BSGS Baby-Step Table',
  'giant-card': 'Phase 2 · Giant-Step Search for Card Loop',
  'giant-door': 'Phase 3 · Giant-Step Search for Door Loop',
  derive: 'Phase 4 · Deriving Shared Encryption Key',
};

function NodeCard({
  x, y, width, title, subtitle, value, active, solved,
}: {
  readonly x: number; readonly y: number; readonly width: number;
  readonly title: string; readonly subtitle: string; readonly value: string;
  readonly active: boolean; readonly solved: boolean;
}) {
  const stroke = solved ? 'var(--ok)' : active ? 'var(--accent)' : 'var(--border)';
  return (
    <g>
      <rect x={x} y={y} width={width} height={92} rx={10} fill="var(--surface)" stroke={stroke} strokeWidth={active || solved ? 2.2 : 1.2} />
      <text x={x + width / 2} y={y + 24} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--text)">{title}</text>
      <text x={x + width / 2} y={y + 44} textAnchor="middle" fontSize={10.5} fill="var(--muted)">{subtitle}</text>
      <text x={x + width / 2} y={y + 72} textAnchor="middle" fontSize={14} fontWeight={700} fill={solved ? 'var(--ok)' : 'var(--accent)'}>{value}</text>
    </g>
  );
}

/** Light-mode SVG diagram of the RFID Diffie-Hellman BSGS handshake. */
export function HandshakeDiagramSvg({ keys, frame }: HandshakeDiagramSvgProps) {
  const ratio = Math.min(1, frame.value / HANDSHAKE_MODULUS);
  const needleX = 64 + ratio * 492;
  return (
    <svg
      viewBox="0 0 620 310"
      role="img"
      aria-label={`Combo Breaker handshake ${PHASE_LABELS[frame.phase]}`}
      style={{ width: '100%', maxWidth: 620, display: 'block', margin: '0 auto' }}
    >
      <rect x={12} y={10} width={596} height={290} rx={12} fill="var(--bg)" stroke="var(--border)" />
      <text x={310} y={36} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--text)">
        {PHASE_LABELS[frame.phase]}
      </text>
      <NodeCard
        x={32} y={54} width={164} title="RFID Card"
        subtitle={`pk = ${keys.cardPublicKey}`}
        value={frame.cardLoopSize !== null ? `loop = ${frame.cardLoopSize}` : `7^e mod P`}
        active={frame.phase === 'giant-card'} solved={frame.cardLoopSize !== null}
      />
      <NodeCard
        x={228} y={54} width={164} title="BSGS Engine"
        subtitle={`stride m = ${frame.bsgsStride} · g = ${INITIAL_SUBJECT}`}
        value={`e = ${frame.exponent}`}
        active={frame.phase === 'baby'} solved={frame.encryptionKey !== null}
      />
      <NodeCard
        x={424} y={54} width={164} title="Hotel Door"
        subtitle={`pk = ${keys.doorPublicKey}`}
        value={frame.doorLoopSize !== null ? `loop = ${frame.doorLoopSize}` : `7^e mod P`}
        active={frame.phase === 'giant-door'} solved={frame.doorLoopSize !== null}
      />
      <line x1={196} y1={100} x2={228} y2={100} stroke="var(--border)" strokeWidth={1.8} strokeDasharray="4 3" />
      <line x1={392} y1={100} x2={424} y2={100} stroke="var(--border)" strokeWidth={1.8} strokeDasharray="4 3" />
      <rect x={64} y={172} width={492} height={18} rx={9} fill="var(--surface)" stroke="var(--border)" />
      <rect x={64} y={172} width={Math.max(8, ratio * 492)} height={18} rx={9} fill="var(--accent)" opacity={0.25} />
      <circle cx={needleX} cy={181} r={7} fill={frame.encryptionKey !== null ? 'var(--gold)' : 'var(--accent)'} />
      <text x={310} y={210} textAnchor="middle" fontSize={11} fill="var(--muted)">
        {`Residue mod ${HANDSHAKE_MODULUS}: ${frame.value}`}
      </text>
      <rect
        x={150} y={226} width={320} height={54} rx={10} fill="var(--surface)"
        stroke={frame.encryptionKey !== null ? 'var(--gold)' : 'var(--border)'}
        strokeWidth={frame.encryptionKey !== null ? 2.5 : 1.2}
      />
      <text x={310} y={248} textAnchor="middle" fontSize={11} fill="var(--muted)">
        Shared Encryption Key (door_pk^card_loop mod 20201227)
      </text>
      <text x={310} y={270} textAnchor="middle" fontSize={16} fontWeight={700} fill={frame.encryptionKey !== null ? 'var(--gold)' : 'var(--muted)'}>
        {frame.encryptionKey !== null ? `${frame.encryptionKey}` : 'Computing…'}
      </text>
    </svg>
  );
}
