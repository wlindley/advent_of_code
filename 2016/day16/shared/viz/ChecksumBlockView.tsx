import type { DragonTraceFrame } from '../index';

export interface ChecksumBlockViewProps {
  readonly frame: DragonTraceFrame;
  readonly fullChecksum: string;
}

function slotStyle(index: number, activeIndex: number, isRevealed: boolean, bit: string) {
  const isActive = index === activeIndex;
  let background = 'var(--surface)';
  let color = 'var(--muted)';
  let borderColor = 'var(--border)';

  if (isActive) {
    background = 'var(--accent)';
    color = 'var(--surface)';
    borderColor = 'var(--accent)';
  } else if (isRevealed) {
    background = bit === '1' ? 'var(--ok)' : 'var(--bg)';
    color = bit === '1' ? 'var(--surface)' : 'var(--text)';
    borderColor = bit === '1' ? 'var(--ok)' : 'var(--border)';
  }

  return {
    minWidth: '2rem',
    padding: '0.28rem 0.4rem',
    borderRadius: '6px',
    border: `1px solid ${borderColor}`,
    background,
    color,
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: '0.85rem',
    fontWeight: isActive || isRevealed ? 700 : 500,
    textAlign: 'center' as const,
  };
}

function ChecksumSlotsGrid({ frame, fullChecksum }: ChecksumBlockViewProps) {
  const slots = Array.from({ length: frame.totalBlocks }, (_, idx) => idx);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
      {slots.map((idx) => {
        const revealed = idx <= frame.blockIndex;
        const bit = revealed ? (fullChecksum[idx] ?? '?') : '·';
        return (
          <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.15rem' }}>
            <span style={slotStyle(idx, frame.blockIndex, revealed, bit)} title={`Checksum bit #${idx}`}>
              {bit}
            </span>
            <span className="muted" style={{ fontSize: '0.68rem', fontVariantNumeric: 'tabular-nums' }}>
              #{idx}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function ActiveBlockDetails({ frame }: { readonly frame: DragonTraceFrame }) {
  const parityLabel =
    frame.reductionRounds === 0
      ? `Single bit = ${frame.checksumBit}`
      : frame.blockParity === 0
        ? 'Even 1s → 1'
        : 'Odd 1s → 0';
  const truncated = frame.blockSize > frame.previewBits.length;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.45rem',
        padding: '0.7rem 0.85rem',
        borderRadius: '8px',
        border: '1px solid var(--border)',
        background: 'var(--surface)',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'center' }}>
        <strong style={{ color: 'var(--text)', fontVariantNumeric: 'tabular-nums' }}>
          Block #{frame.blockIndex} [{frame.blockStart.toLocaleString()}..{frame.blockEnd.toLocaleString()})
        </strong>
        <span
          className="badge"
          style={{
            borderColor: frame.checksumBit === '1' ? 'var(--ok)' : 'var(--gold)',
            color: frame.checksumBit === '1' ? 'var(--ok)' : 'var(--gold)',
          }}
        >
          {parityLabel}
        </span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
        <span className="muted" style={{ fontSize: '0.8rem' }}>
          First {frame.previewBits.length} bits:
        </span>
        <code style={{ fontSize: '0.82rem', color: 'var(--text)', wordBreak: 'break-all' }}>
          {frame.previewBits}{truncated ? ` … (+${(frame.blockSize - frame.previewBits.length).toLocaleString()} bits)` : ''}
        </code>
      </div>
    </div>
  );
}

/** Renders the odd-length checksum slots lighting up block-by-block and the active block inspection panel. */
export function ChecksumBlockView({ frame, fullChecksum }: ChecksumBlockViewProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        padding: '0.85rem',
        borderRadius: '8px',
        border: '1px solid var(--border)',
        background: 'var(--bg)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
        <span style={{ color: 'var(--text)', fontWeight: 600 }}>
          Checksum Slots ({frame.blockIndex + 1} / {frame.totalBlocks} resolved)
        </span>
        <code style={{ fontSize: '0.82rem', color: 'var(--accent)' }}>
          {frame.checksumSoFar}
        </code>
      </div>
      <ChecksumSlotsGrid frame={frame} fullChecksum={fullChecksum} />
      <ActiveBlockDetails frame={frame} />
    </div>
  );
}
