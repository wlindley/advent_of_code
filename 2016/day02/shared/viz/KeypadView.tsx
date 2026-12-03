import type { CSSProperties } from 'react';
import type { KeypadTraceFrame, MoveDir } from '../index';

const BLOCKED_EDGE_STYLE: Record<MoveDir, CSSProperties> = {
  U: { borderTopColor: 'var(--warn)', borderTopWidth: '4px' },
  D: { borderBottomColor: 'var(--warn)', borderBottomWidth: '4px' },
  L: { borderLeftColor: 'var(--warn)', borderLeftWidth: '4px' },
  R: { borderRightColor: 'var(--warn)', borderRightWidth: '4px' },
};

const BASE_KEY_STYLE: CSSProperties = {
  height: '52px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '10px',
  border: '2px solid var(--border)',
  background: 'var(--surface)',
  color: 'var(--text)',
  fontWeight: 700,
  fontSize: '1.1rem',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  boxShadow: '0 2px 0 var(--border)',
  transition: 'transform 120ms ease, background-color 120ms ease, border-color 120ms ease',
};

function computeKeyStyle(
  isActive: boolean,
  justPressed: boolean,
  wasBlocked: boolean,
  lastMove: MoveDir | null,
): CSSProperties {
  if (!isActive) return BASE_KEY_STYLE;
  const blockedEdge = wasBlocked && lastMove !== null ? BLOCKED_EDGE_STYLE[lastMove] : {};
  if (justPressed) {
    return {
      ...BASE_KEY_STYLE,
      background: 'var(--ok)',
      color: 'var(--surface)',
      borderColor: 'var(--ok)',
      boxShadow: '0 0 0 3px rgba(26, 127, 55, 0.25)',
      transform: 'translateY(1px) scale(1.05)',
      ...blockedEdge,
    };
  }
  return {
    ...BASE_KEY_STYLE,
    background: 'var(--accent)',
    color: 'var(--surface)',
    borderColor: 'var(--accent)',
    boxShadow: wasBlocked ? '0 0 0 3px rgba(188, 76, 0, 0.25)' : '0 2px 0 var(--accent)',
    ...blockedEdge,
  };
}

function KeypadCell({
  label,
  isActive,
  frame,
}: {
  readonly label: string | null;
  readonly isActive: boolean;
  readonly frame: KeypadTraceFrame;
}) {
  if (label === null) return <div aria-hidden="true" />;
  const style = computeKeyStyle(isActive, frame.justPressed, frame.wasBlocked, frame.lastMove);
  return (
    <div
      role="gridcell"
      aria-label={`Key ${label}${isActive ? ' (current)' : ''}`}
      aria-current={isActive ? 'true' : undefined}
      style={style}
    >
      {label}
    </div>
  );
}

function CodeReadoutBar({
  codeSoFar,
  justPressed,
}: {
  readonly codeSoFar: string;
  readonly justPressed: boolean;
}) {
  const digits = codeSoFar.length > 0 ? Array.from(codeSoFar) : ['_'];
  return (
    <div
      aria-label="Entered bathroom code readout"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        padding: '0.55rem 0.85rem',
        borderRadius: '8px',
        border: '1px solid var(--border)',
        background: 'var(--surface)',
      }}
    >
      <span className="eyebrow" style={{ margin: 0 }}>Code Readout</span>
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
        {digits.map((ch, idx) => {
          const isLatest = codeSoFar.length > 0 && justPressed && idx === digits.length - 1;
          return (
            <span
              key={`${idx}-${ch}`}
              style={{
                minWidth: '30px',
                height: '32px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '6px',
                border: `1.5px solid ${isLatest ? 'var(--ok)' : 'var(--border)'}`,
                background: isLatest ? 'var(--ok)' : 'var(--bg)',
                color: isLatest ? 'var(--surface)' : 'var(--text)',
                fontWeight: 700,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** Tactile keypad grid and digital code readout for AoC 2016 Day 2. */
export function KeypadView({ frame }: { readonly frame: KeypadTraceFrame }) {
  const { layout, currentPos } = frame;
  return (
    <div
      className="stack"
      style={{
        maxWidth: '360px',
        padding: '0.9rem',
        borderRadius: '10px',
        border: '1px solid var(--border)',
        background: 'var(--bg)',
      }}
    >
      <CodeReadoutBar codeSoFar={frame.codeSoFar} justPressed={frame.justPressed} />
      <div
        role="grid"
        aria-label={`${layout.mode} bathroom keypad`}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${layout.cols}, minmax(44px, 56px))`,
          gap: '8px',
          justifyContent: 'center',
        }}
      >
        {layout.cells.flatMap((row, r) =>
          row.map((cell, c) => (
            <KeypadCell
              key={`${r}-${c}`}
              label={cell}
              isActive={r === currentPos.row && c === currentPos.col}
              frame={frame}
            />
          )),
        )}
      </div>
    </div>
  );
}
