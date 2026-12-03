import { WINDOW_SIZE, type PadTraceFrame } from '../index';

export interface KeyStreamViewProps {
  readonly frame: PadTraceFrame;
  readonly recentFrames: readonly PadTraceFrame[];
}

interface HighlightParts {
  readonly before: string;
  readonly match: string;
  readonly after: string;
}

function splitFirstMatch(hash: string, needle: string): HighlightParts {
  const pos = hash.indexOf(needle);
  if (pos < 0) return { before: hash, match: '', after: '' };
  return {
    before: hash.slice(0, pos),
    match: hash.slice(pos, pos + needle.length),
    after: hash.slice(pos + needle.length),
  };
}

function HighlightedHashRow({
  label,
  hash,
  needle,
  badgeText,
  highlightBg,
}: {
  readonly label: string;
  readonly hash: string;
  readonly needle: string;
  readonly badgeText: string;
  readonly highlightBg: string;
}) {
  const parts = splitFirstMatch(hash, needle);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem' }}>
        <span className="muted">{label}</span>
        <span className="badge">{badgeText}</span>
      </div>
      <code
        style={{
          display: 'block',
          padding: '0.45rem 0.6rem',
          borderRadius: '6px',
          border: '1px solid var(--border)',
          background: 'var(--surface)',
          color: 'var(--text)',
          fontSize: '0.88rem',
          letterSpacing: '0.03em',
          overflowX: 'auto',
          whiteSpace: 'nowrap',
        }}
      >
        <span>{parts.before}</span>
        <mark
          style={{
            background: highlightBg,
            color: 'var(--surface)',
            padding: '0.05rem 0.2rem',
            borderRadius: '4px',
            fontWeight: 700,
          }}
        >
          {parts.match}
        </mark>
        <span>{parts.after}</span>
      </code>
    </div>
  );
}

function WindowGapBar({ frame }: { readonly frame: PadTraceFrame }) {
  const pct = Math.min(100, Math.max(1, (frame.gap / WINDOW_SIZE) * 100));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
        <span className="muted">1000-hash lookahead window</span>
        <span className="nowrap" style={{ color: 'var(--text)', fontWeight: 600 }}>
          +{frame.gap} / {WINDOW_SIZE}
        </span>
      </div>
      <div
        style={{
          height: '8px',
          borderRadius: '999px',
          background: 'var(--border)',
          overflow: 'hidden',
        }}
        aria-label={`Confirming offset ${frame.gap} within ${WINDOW_SIZE}`}
      >
        <div style={{ width: `${pct}%`, height: '100%', background: 'var(--ok)', borderRadius: '999px' }} />
      </div>
    </div>
  );
}

/** Displays active key/confirming hashes with highlighted runs and recent confirmed keys. */
export function KeyStreamView({ frame, recentFrames }: KeyStreamViewProps) {
  const triple = frame.digitChar.repeat(3);
  const quint = frame.digitChar.repeat(5);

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
      <HighlightedHashRow
        label={`Candidate Hash (index ${frame.index})`}
        hash={frame.keyHash}
        needle={triple}
        badgeText={`First triple: ${triple}`}
        highlightBg="var(--accent)"
      />
      <HighlightedHashRow
        label={`Confirming Hash (index ${frame.confirmingIndex})`}
        hash={frame.confirmingHash}
        needle={quint}
        badgeText={`Quintuple: ${quint}`}
        highlightBg="var(--ok)"
      />
      <WindowGapBar frame={frame} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        <span className="muted" style={{ fontSize: '0.78rem' }}>Recently confirmed keys</span>
        <div className="table-scroll">
          <table className="quality-table">
            <thead>
              <tr>
                <th>Key #</th>
                <th>Index</th>
                <th>Confirming</th>
                <th>Gap</th>
                <th>Digit</th>
              </tr>
            </thead>
            <tbody>
              {recentFrames.map((item) => {
                const isActive = item.keyNumber === frame.keyNumber;
                return (
                  <tr
                    key={item.keyNumber}
                    style={isActive ? { background: 'var(--surface)', fontWeight: 700 } : undefined}
                  >
                    <td className="nowrap">#{item.keyNumber}</td>
                    <td className="nowrap">{item.index}</td>
                    <td className="nowrap">{item.confirmingIndex}</td>
                    <td className="nowrap">+{item.gap}</td>
                    <td>
                      <code>{item.digitChar}</code>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
