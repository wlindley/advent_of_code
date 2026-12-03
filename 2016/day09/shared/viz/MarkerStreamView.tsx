import { formatCompactBigInt } from '../../../../shared/core';
import type { DecompressionMode, DecompressionTraceFrame } from '../types';

export interface MarkerStreamViewProps {
  readonly stream: string;
  readonly frame: DecompressionTraceFrame;
  readonly mode: DecompressionMode;
}

const CONTEXT_RADIUS = 28;
const MAX_ACTIVE_SLICE = 48;

const PANEL_STYLE = {
  background: 'var(--surface-2, var(--bg))',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '0.85rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.65rem',
} as const;

const STREAM_BOX_STYLE = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: '6px',
  padding: '0.65rem 0.75rem',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: '0.86rem',
  lineHeight: 1.6,
  overflowWrap: 'anywhere',
} as const;

interface StreamWindow {
  readonly prefixClipped: boolean;
  readonly suffixClipped: boolean;
  readonly prefix: string;
  readonly token: string;
  readonly payload: string;
  readonly payloadRemainder: number;
  readonly suffix: string;
}

function sliceWindow(stream: string, frame: DecompressionTraceFrame): StreamWindow {
  const winStart = Math.max(0, frame.startIndex - CONTEXT_RADIUS);
  const prefix = stream.slice(winStart, frame.startIndex);
  const activeStart = frame.kind === 'marker' ? frame.startIndex + frame.token.length : frame.startIndex;
  const activeSliceEnd = Math.min(frame.endIndex, activeStart + MAX_ACTIVE_SLICE);
  const activeSlice = stream.slice(activeStart, activeSliceEnd);
  const payloadRemainder = frame.endIndex - activeSliceEnd;
  const suffixStart = frame.endIndex;
  const winEnd = Math.min(stream.length, suffixStart + CONTEXT_RADIUS);
  const suffix = stream.slice(suffixStart, winEnd);
  return {
    prefixClipped: winStart > 0,
    suffixClipped: winEnd < stream.length,
    prefix,
    token: frame.kind === 'marker' ? frame.token : activeSlice,
    payload: frame.kind === 'marker' ? activeSlice : '',
    payloadRemainder,
    suffix,
  };
}

function FormulaCard({ frame, mode }: { readonly frame: DecompressionTraceFrame; readonly mode: DecompressionMode }) {
  const unitLabel = frame.kind === 'literal' ? 'literal' : mode === 'v2' ? 'recursive inner' : 'flat span';
  const unitValue = frame.kind === 'marker' && mode === 'v2' ? frame.innerLength : BigInt(frame.spanLength);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', fontSize: '0.88rem' }}>
      <span className="eyebrow" style={{ margin: 0 }}>Formula</span>
      <span>
        <code>{unitValue.toLocaleString()}</code> ({unitLabel}) × <code>{frame.repeatCount.toLocaleString()}</code> ={' '}
        <strong style={{ color: 'var(--ok)' }}>+{frame.contribution.toLocaleString()}</strong>
      </span>
      <span className="muted">
        Running total: <strong style={{ color: 'var(--text)' }}>{frame.lengthSoFar.toLocaleString()}</strong>{' '}
        ({formatCompactBigInt(frame.lengthSoFar)})
      </span>
    </div>
  );
}

/** Light-mode sliding-window inspector highlighting the active marker, payload span, and length formula. */
export function MarkerStreamView({ stream, frame, mode }: MarkerStreamViewProps) {
  const win = sliceWindow(stream, frame);
  const isMarker = frame.kind === 'marker';
  return (
    <div style={PANEL_STYLE}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <span className="eyebrow">
          Compressed Stream Window ([{frame.startIndex}..{frame.endIndex}) of {stream.length})
        </span>
        <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.78rem', color: 'var(--text-muted, var(--muted))' }}>
          <span>● Marker: <strong style={{ color: 'var(--accent)' }}>blue</strong></span>
          <span>● Payload / Literal: <strong style={{ color: isMarker ? 'var(--gold)' : 'var(--ok)' }}>{isMarker ? 'gold' : 'green'}</strong></span>
        </div>
      </div>

      <div style={STREAM_BOX_STYLE} aria-label="Sliding window around active decompression segment">
        {win.prefixClipped && <span className="muted">…</span>}
        <span className="muted">{win.prefix}</span>
        <mark
          style={{
            background: 'transparent',
            color: isMarker ? 'var(--accent)' : 'var(--ok)',
            fontWeight: 700,
            borderBottom: `2px solid ${isMarker ? 'var(--accent)' : 'var(--ok)'}`,
            paddingInline: '2px',
          }}
        >
          {win.token}
        </mark>
        {isMarker && (
          <span
            style={{
              color: 'var(--gold)',
              fontWeight: 600,
              borderBottom: '2px dashed var(--gold)',
              paddingInline: '2px',
            }}
          >
            {win.payload}
            {win.payloadRemainder > 0 && `… (+${win.payloadRemainder} chars)`}
          </span>
        )}
        {!isMarker && win.payloadRemainder > 0 && (
          <span className="muted">… (+{win.payloadRemainder} chars)</span>
        )}
        <span className="muted">{win.suffix}</span>
        {win.suffixClipped && <span className="muted">…</span>}
      </div>

      <FormulaCard frame={frame} mode={mode} />
    </div>
  );
}
