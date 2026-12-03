import type { PlumbingTraceFrame } from '../types';

export interface PipeGroupsViewProps {
  readonly frame: PlumbingTraceFrame;
}

function extractRemainingTopSizes(
  topGroupSizes: readonly number[],
  groupZeroSize: number,
): { readonly remaining: readonly number[]; readonly groupZeroInTop: boolean } {
  let groupZeroInTop = false;
  const remaining: number[] = [];
  for (const size of topGroupSizes) {
    if (!groupZeroInTop && size === groupZeroSize) {
      groupZeroInTop = true;
      continue;
    }
    remaining.push(size);
  }
  return { remaining, groupZeroInTop };
}

function GroupSizeBar({
  label,
  size,
  maxSize,
  barColor,
}: {
  readonly label: string;
  readonly size: number;
  readonly maxSize: number;
  readonly barColor: string;
}) {
  const widthPct = Math.max(2, Math.round((size / maxSize) * 100));
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '64px 1fr 48px', gap: '0.5rem', alignItems: 'center' }}>
      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text)' }}>{label}</span>
      <div style={{ height: 12, borderRadius: 999, background: 'var(--bg)', border: '1px solid var(--border)', overflow: 'hidden' }}>
        <div style={{ width: `${widthPct}%`, height: '100%', background: barColor, transition: 'width 120ms ease' }} />
      </div>
      <span className="nowrap" style={{ fontSize: '0.8rem', textAlign: 'right', color: 'var(--text)' }}>{size}</span>
    </div>
  );
}

/** Light-mode histogram of top connected pipe groups with Group 0 highlighted in gold. */
export function PipeGroupsView({ frame }: PipeGroupsViewProps) {
  const { remaining, groupZeroInTop } = extractRemainingTopSizes(frame.topGroupSizes, frame.groupZeroSize);
  const maxSize = Math.max(1, frame.groupZeroSize, ...remaining);
  const rankOffset = groupZeroInTop ? 2 : 1;
  const progressPct = frame.totalMerges === 0 ? 100 : Math.round((frame.mergedCount / frame.totalMerges) * 100);
  const linkLabel = frame.lastMerge === null
    ? 'Initial state'
    : `${frame.lastMerge.fromId} <-> ${frame.lastMerge.toId}`;

  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 8,
        padding: '0.9rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)' }}>
          Union Merges: {frame.mergedCount} / {frame.totalMerges} ({progressPct}%)
        </span>
        <span className="badge" style={{ color: 'var(--text)', background: 'var(--bg)' }}>
          {linkLabel}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Union merge progress"
        aria-valuemin={0}
        aria-valuemax={frame.totalMerges}
        aria-valuenow={frame.mergedCount}
        style={{ height: 8, borderRadius: 999, background: 'var(--bg)', border: '1px solid var(--border)', overflow: 'hidden' }}
      >
        <div style={{ width: `${progressPct}%`, height: '100%', background: 'var(--ok)', transition: 'width 120ms ease' }} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        <GroupSizeBar label="Group 0" size={frame.groupZeroSize} maxSize={maxSize} barColor="var(--gold)" />
        {remaining.map((size, idx) => (
          <GroupSizeBar
            key={`group-${idx + rankOffset}-${size}`}
            label={`Top ${idx + rankOffset}`}
            size={size}
            maxSize={maxSize}
            barColor="var(--accent)"
          />
        ))}
      </div>
    </div>
  );
}
