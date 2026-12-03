import type { BridgeTraceFrame, OrientedSegment } from '../index';

export interface BridgeSpanViewProps {
  readonly frame: BridgeTraceFrame;
  readonly maxPinSum: number;
  readonly finalStatesExplored: number;
  readonly isFinal: boolean;
}

const PANEL_STYLE = {
  border: '1px solid var(--border)',
  borderRadius: 8,
  padding: '0.85rem',
  background: 'var(--surface)',
  minWidth: 0,
} as const;

function segmentTone(segment: OrientedSegment, maxPinSum: number): string {
  const ratio = maxPinSum <= 0 ? 0 : (segment.fromPort + segment.toPort) / maxPinSum;
  if (ratio >= 0.75) return 'var(--gold)';
  if (ratio >= 0.4) return 'var(--accent)';
  return 'var(--ok)';
}

function KpiCard({ label, value, tone }: { readonly label: string; readonly value: string; readonly tone: string }) {
  return (
    <div style={{ border: `1px solid ${tone}`, borderRadius: 6, padding: '0.4rem 0.6rem', background: 'var(--bg)' }}>
      <span className="eyebrow" style={{ fontSize: '0.68rem' }}>{label}</span>
      <code style={{ color: 'var(--text)', fontWeight: 700, fontSize: '0.96rem' }}>{value}</code>
    </div>
  );
}

function SegmentBlock({ segment, maxPinSum }: { readonly segment: OrientedSegment; readonly maxPinSum: number }) {
  const tone = segmentTone(segment, maxPinSum);
  const sum = segment.fromPort + segment.toPort;
  const isLoop = segment.fromPort === segment.toPort;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
      <span aria-hidden="true" style={{ color: 'var(--muted)', fontWeight: 700, fontSize: '0.8rem' }}>--</span>
      <div
        title={`Component #${segment.id}: ${segment.fromPort}/${segment.toPort} (+${sum} strength)`}
        style={{
          border: `1.5px solid ${tone}`,
          borderTopWidth: 4,
          borderRadius: 6,
          padding: '0.32rem 0.5rem',
          background: 'var(--surface)',
          color: 'var(--text)',
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          minWidth: 62,
        }}
      >
        <code style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text)' }}>
          {segment.fromPort} | {segment.toPort}
        </code>
        <span style={{ fontSize: '0.68rem', color: 'var(--muted)', fontVariantNumeric: 'tabular-nums' }}>
          +{sum}{isLoop ? ' loop' : ''}
        </span>
      </div>
    </div>
  );
}

/** Displays bridge KPI strip, DFS search progress, and chained magnetic port segments. */
export function BridgeSpanView({ frame, maxPinSum, finalStatesExplored, isFinal }: BridgeSpanViewProps) {
  const pct = finalStatesExplored <= 0 ? 100 : Math.min(100, Math.round((frame.statesExplored / finalStatesExplored) * 100));
  const modeTone = isFinal ? 'var(--ok)' : 'var(--accent)';

  return (
    <div className="stack" style={{ gap: '0.75rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.5rem' }}>
        <KpiCard label="Bridge Strength" value={frame.strength.toLocaleString('en-US')} tone={modeTone} />
        <KpiCard label="Bridge Length" value={`${frame.length} / ${frame.componentCount}`} tone="var(--border)" />
        <KpiCard label="States Explored" value={`${frame.statesExplored.toLocaleString('en-US')} (${pct}%)`} tone="var(--border)" />
      </div>

      <div style={PANEL_STYLE}>
        <div className="day-header" style={{ marginBottom: '0.55rem' }}>
          <span className="eyebrow">Magnetic Span from Port 0</span>
          <span className="badge nowrap" style={{ borderColor: modeTone, color: modeTone }}>
            {frame.mode === 'strongest' ? 'Max Strength' : 'Max Length -> Strength'}
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.35rem 0.25rem' }}>
          <div
            style={{
              border: '2px solid var(--text)',
              borderRadius: 6,
              padding: '0.35rem 0.55rem',
              background: 'var(--bg)',
              color: 'var(--text)',
              fontWeight: 700,
              fontSize: '0.84rem',
            }}
          >
            Port 0
          </div>
          {frame.path.length === 0 ? (
            <span className="muted" style={{ fontSize: '0.84rem', marginLeft: '0.45rem' }}>
              No components connected yet.
            </span>
          ) : (
            frame.path.map((segment) => (
              <SegmentBlock key={segment.id} segment={segment} maxPinSum={maxPinSum} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
