import type { CSSProperties } from 'react';
import type { CharKind, StreamToken, StreamTraceFrame } from '../index';

export interface StreamWindowViewProps {
  readonly frame: StreamTraceFrame;
}

const PANEL_STYLE: CSSProperties = {
  border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--surface)',
  padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.7rem',
};

const TAPE_STYLE: CSSProperties = {
  display: 'flex', flexWrap: 'wrap', gap: '0.28rem', padding: '0.6rem',
  borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg)',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
};

const PROGRESS_TRACK: CSSProperties = {
  height: 8, borderRadius: 999, border: '1px solid var(--border)', background: 'var(--bg)', overflow: 'hidden',
};

function tokenColor(kind: CharKind): string {
  if (kind === 'group-open' || kind === 'group-close') return 'var(--accent)';
  if (kind === 'garbage-delim') return 'var(--warn)';
  if (kind === 'garbage-char') return 'var(--gold)';
  return 'var(--muted)';
}

function tokenStyle(token: StreamToken, cursor: number): CSSProperties {
  const isActive = cursor > 0 && token.index === cursor - 1;
  const isPast = token.index < cursor;
  const isCanceled = token.kind === 'escape' || token.kind === 'canceled';
  const color = tokenColor(token.kind);
  return {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    minWidth: '1.65rem', height: '1.85rem', padding: '0 0.3rem', borderRadius: '5px',
    fontSize: '0.88rem', fontWeight: isActive ? 700 : 600, color,
    background: isActive ? 'color-mix(in srgb, var(--ok) 14%, var(--surface))' : 'var(--surface)',
    border: isActive ? '2px solid var(--ok)' : `1px solid color-mix(in srgb, ${color} 45%, var(--border))`,
    textDecoration: isCanceled ? 'line-through' : 'none',
    opacity: isPast || isActive ? 1 : 0.68,
  };
}

function StatePill({ frame }: StreamWindowViewProps) {
  const modeText = frame.inGarbage ? 'IN GARBAGE' : `GROUP DEPTH ${frame.depth}`;
  const modeColor = frame.inGarbage ? 'var(--warn)' : 'var(--accent)';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: '0.2rem 0.6rem', borderRadius: '999px',
      border: `1px solid ${modeColor}`, color: modeColor, background: 'var(--bg)',
      fontSize: '0.78rem', fontWeight: 700,
    }}>
      {modeText} · Canceled: {frame.canceledCount.toLocaleString()}
    </span>
  );
}

/** Light-mode sliding character-tape visualizer with color-coded stream tokens. */
export function StreamWindowView({ frame }: StreamWindowViewProps) {
  const pct = frame.streamLength === 0 ? 0 : Math.round((frame.cursor / frame.streamLength) * 100);
  const firstIdx = frame.windowTokens.length > 0 ? frame.windowTokens[0]!.index : 0;
  const lastIdx = frame.windowTokens.length > 0 ? frame.windowTokens[frame.windowTokens.length - 1]!.index : 0;

  return (
    <div style={PANEL_STYLE}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <StatePill frame={frame} />
        <div className="chart-legend" aria-label="Stream token color legend">
          <span className="chart-legend-item"><span className="legend-swatch" style={{ borderTopColor: 'var(--accent)' }} />Group</span>
          <span className="chart-legend-item"><span className="legend-swatch" style={{ borderTopColor: 'var(--warn)' }} />Delim</span>
          <span className="chart-legend-item"><span className="legend-swatch" style={{ borderTopColor: 'var(--gold)' }} />Garbage</span>
          <span className="chart-legend-item"><span className="legend-swatch" style={{ borderTopColor: 'var(--muted)' }} />Escaped</span>
          <span className="chart-legend-item"><span className="legend-swatch" style={{ borderTopColor: 'var(--ok)' }} />Cursor</span>
        </div>
      </div>

      <div style={PROGRESS_TRACK} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Stream progress">
        <div style={{ width: `${pct}%`, height: '100%', background: 'var(--accent)' }} />
      </div>

      <div style={TAPE_STYLE} aria-label={`Stream window indices ${firstIdx} to ${lastIdx}`}>
        {frame.windowTokens.map((token) => (
          <span key={token.index} style={tokenStyle(token, frame.cursor)} title={`#${token.index} '${token.char}' (${token.kind})`}>
            {token.char === ' ' ? '␣' : token.char}
          </span>
        ))}
      </div>
    </div>
  );
}
