import type { CSSProperties } from 'react';
import type { DanceTraceFrame } from '../index';

function dancerTileStyle(letter: string, highlighted: boolean, isFinal: boolean): CSSProperties {
  const code = letter.charCodeAt(0) - 97;
  const hue = (code * 22.5) % 360;
  const ringColor = isFinal ? 'var(--ok)' : 'var(--accent)';
  return {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.15rem',
    minWidth: '2.7rem',
    padding: '0.45rem 0.35rem',
    borderRadius: '8px',
    background: `hsl(${hue} 70% 92%)`,
    color: 'var(--text)',
    border: highlighted ? `2px solid ${ringColor}` : '1px solid var(--border)',
    boxShadow: highlighted ? `0 0 0 2px color-mix(in srgb, ${ringColor} 24%, transparent)` : 'none',
    transition: 'transform 0.15s ease, box-shadow 0.15s ease',
    transform: highlighted ? 'translateY(-2px)' : 'none',
  };
}

function DancerTile({
  letter,
  position,
  highlighted,
  isFinal,
}: {
  readonly letter: string;
  readonly position: number;
  readonly highlighted: boolean;
  readonly isFinal: boolean;
}) {
  return (
    <div style={dancerTileStyle(letter, highlighted, isFinal)} aria-label={`Position ${position}: dancer ${letter}`}>
      <span className="nowrap" style={{ fontSize: '0.7rem', color: 'var(--muted)', fontWeight: 600 }}>
        {position}
      </span>
      <strong
        style={{
          fontSize: '1.05rem',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          lineHeight: 1.1,
        }}
      >
        {letter}
      </strong>
    </div>
  );
}

/** Light-mode 16-dancer promenade stage with per-letter tints and active highlight rings. */
export function DancerStageView({
  frame,
  isFinal,
}: {
  readonly frame: DanceTraceFrame;
  readonly isFinal: boolean;
}) {
  const highlighted = new Set(frame.highlightIndices);
  const progressMax = Math.max(1, frame.totalSteps);
  const progressPct = ((frame.step / progressMax) * 100).toFixed(1);

  return (
    <div className="stack">
      <div className="progress-row" style={{ margin: 0 }}>
        <progress value={frame.step} max={progressMax} aria-label="Dance progression" />
        <span className="muted nowrap" style={{ fontSize: '0.82rem' }}>{progressPct}%</span>
      </div>
      <div
        style={{
          padding: '0.85rem',
          borderRadius: '10px',
          border: '1px solid var(--border)',
          background: 'var(--surface)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
            {frame.actionLabel}
          </span>
          <span className="nowrap" style={{ fontSize: '0.85rem', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
            Order: <strong>{frame.lineup}</strong>
          </span>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(2.7rem, 1fr))',
            gap: '0.45rem',
          }}
        >
          {Array.from(frame.lineup, (letter, pos) => (
            <DancerTile
              key={`${pos}-${letter}`}
              letter={letter}
              position={pos}
              highlighted={highlighted.has(pos)}
              isFinal={isFinal}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
