import type { CSSProperties } from 'react';
import { LOW_16_MASK, type DuelTraceFrame } from '../index';

function toBinary32(value: number): string {
  return (value >>> 0).toString(2).padStart(32, '0');
}

function toHex32(value: number): string {
  return `0x${(value >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
}

function toHex16(value: number): string {
  return `0x${(value & LOW_16_MASK).toString(16).toUpperCase().padStart(4, '0')}`;
}

function countMatchingLowBits(bitsA: string, bitsB: string): number {
  let count = 0;
  for (let i = 16; i < 32; i += 1) {
    if (bitsA[i] === bitsB[i]) count += 1;
  }
  return count;
}

function bitCellStyle(isLow16: boolean, bitMatches: boolean): CSSProperties {
  const base: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '1.35rem',
    height: '1.55rem',
    fontSize: '0.78rem',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    borderRadius: '4px',
  };
  if (!isLow16) {
    return { ...base, background: 'var(--bg)', color: 'var(--muted)', border: '1px solid var(--border)' };
  }
  const color = bitMatches ? 'var(--ok)' : 'var(--err)';
  return {
    ...base,
    fontWeight: 700,
    color,
    background: `color-mix(in srgb, ${color} 12%, var(--surface))`,
    border: `1px solid ${color}`,
  };
}

function BitRow({
  label,
  bits,
  otherBits,
}: {
  readonly label: string;
  readonly bits: string;
  readonly otherBits: string;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <span style={{ width: '4.5rem', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text)', flexShrink: 0 }}>
        {label}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
        {Array.from(bits, (bit, idx) => {
          const isLow16 = idx >= 16;
          const matches = bits[idx] === otherBits[idx];
          const divider = idx === 16 ? { marginLeft: '0.55rem', paddingLeft: '0.55rem', borderLeft: '2px solid var(--border)' } : {};
          return (
            <span key={idx} style={divider}>
              <span style={bitCellStyle(isLow16, matches)}>{bit}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

function GeneratorReadout({
  name,
  value,
}: {
  readonly name: string;
  readonly value: number;
}) {
  return (
    <div
      style={{
        flex: '1 1 240px',
        padding: '0.6rem 0.75rem',
        borderRadius: '8px',
        border: '1px solid var(--border)',
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.2rem',
      }}
    >
      <strong style={{ fontSize: '0.84rem', color: 'var(--text)' }}>{name}</strong>
      <span className="nowrap" style={{ fontSize: '0.9rem', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
        {value} · {toHex32(value)}
      </span>
      <span className="muted nowrap" style={{ fontSize: '0.78rem', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
        Low 16 bits: {toHex16(value)}
      </span>
    </div>
  );
}

/** Light-mode 32-bit binary comparison view separating upper 16 and lowest 16 bits. */
export function BitDuelView({ frame }: { readonly frame: DuelTraceFrame }) {
  const bitsA = toBinary32(frame.valueA);
  const bitsB = toBinary32(frame.valueB);
  const lowMatchCount = countMatchingLowBits(bitsA, bitsB);
  const progressPct = ((frame.pairIndex / frame.totalPairs) * 100).toFixed(1);

  return (
    <div className="stack">
      <div className="progress-row" style={{ margin: 0 }}>
        <progress value={frame.pairIndex} max={frame.totalPairs} aria-label="Pair comparison progress" />
        <span className="muted nowrap" style={{ fontSize: '0.82rem' }}>{progressPct}%</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
        <GeneratorReadout name="Generator A" value={frame.valueA} />
        <GeneratorReadout name="Generator B" value={frame.valueB} />
      </div>
      <div
        style={{
          overflowX: 'auto',
          padding: '0.75rem',
          borderRadius: '8px',
          border: '1px solid var(--border)',
          background: 'var(--surface)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.45rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem' }}>
          <span className="muted">Upper 16 bits (ignored) | Lowest 16 bits (judged)</span>
          <span style={{ fontWeight: 700, color: frame.matched ? 'var(--ok)' : 'var(--err)' }}>
            {lowMatchCount}/16 judged bits match
          </span>
        </div>
        <BitRow label="Gen A" bits={bitsA} otherBits={bitsB} />
        <BitRow label="Gen B" bits={bitsB} otherBits={bitsA} />
      </div>
    </div>
  );
}
