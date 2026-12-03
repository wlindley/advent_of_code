import type { FrequencyEntry, SignalMode, SignalTraceFrame } from '../index';

const PANEL_STYLE = {
  background: 'var(--surface-2, var(--bg))',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '0.85rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.65rem',
} as const;

function DecodedSlot({
  char,
  index,
  isActive,
}: {
  readonly char: string | null;
  readonly index: number;
  readonly isActive: boolean;
}) {
  const borderColor = isActive
    ? 'var(--ok)'
    : char !== null
      ? 'var(--accent)'
      : 'var(--border)';

  return (
    <div
      style={{
        border: `2px solid ${borderColor}`,
        background: 'var(--surface)',
        borderRadius: '8px',
        padding: '0.45rem 0.25rem',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.15rem',
      }}
    >
      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted, var(--muted))' }}>
        #{index + 1}
      </span>
      <code
        style={{
          fontSize: '1.3rem',
          fontWeight: 700,
          color: isActive ? 'var(--ok)' : char !== null ? 'var(--text)' : 'var(--text-muted, var(--muted))',
        }}
      >
        {char ?? '_'}
      </code>
    </div>
  );
}

function FrequencyBarRow({
  entry,
  maxCount,
  totalSamples,
  isWinner,
}: {
  readonly entry: FrequencyEntry;
  readonly maxCount: number;
  readonly totalSamples: number;
  readonly isWinner: boolean;
}) {
  const widthPct = maxCount > 0 ? Math.max(4, Math.round((entry.count / maxCount) * 100)) : 0;
  const sharePct = totalSamples > 0 ? Math.round((entry.count / totalSamples) * 100) : 0;
  const textColor = isWinner ? 'var(--ok)' : 'var(--text-muted, var(--muted))';

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2rem 1fr 4.75rem', alignItems: 'center', gap: '0.5rem' }}>
      <code style={{ fontWeight: 700, color: isWinner ? 'var(--ok)' : 'var(--text)' }}>
        {entry.char}
      </code>
      <div
        style={{
          height: '12px',
          background: 'var(--surface)',
          border: `1px solid ${isWinner ? 'var(--ok)' : 'var(--border)'}`,
          borderRadius: '999px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${widthPct}%`,
            height: '100%',
            background: isWinner ? 'var(--ok)' : 'var(--accent)',
            borderRadius: '999px',
          }}
        />
      </div>
      <span style={{ fontSize: '0.8rem', textAlign: 'right', fontWeight: isWinner ? 700 : 500, color: textColor }}>
        {entry.count} ({sharePct}%)
      </span>
    </div>
  );
}

function computeMaxCount(entries: readonly FrequencyEntry[]): number {
  let maxCount = 1;
  for (const entry of entries) {
    if (entry.count > maxCount) maxCount = entry.count;
  }
  return maxCount;
}

/** Displays decoded message slots and ranked column frequency bars for a signal trace frame. */
export function ColumnHistogramView({
  frame,
  mode,
}: {
  readonly frame: SignalTraceFrame;
  readonly mode: SignalMode;
}) {
  const maxCount = computeMaxCount(frame.rankedEntries);
  const modeLabel = mode === 'most-common' ? 'Most Common' : 'Least Common';
  const gridCols = frame.totalColumns <= 24
    ? `repeat(${frame.totalColumns}, minmax(2.2rem, 1fr))`
    : 'repeat(auto-fill, minmax(2.2rem, 1fr))';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={PANEL_STYLE}>
        <span className="eyebrow">
          Decoded Signal ({frame.decodedSoFar.length} / {frame.totalColumns} columns)
        </span>
        <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: '0.45rem' }}>
          {Array.from({ length: frame.totalColumns }, (_, idx) => (
            <DecodedSlot
              key={idx}
              index={idx}
              char={idx < frame.decodedSoFar.length ? frame.decodedSoFar[idx]! : null}
              isActive={idx === frame.columnIndex}
            />
          ))}
        </div>
      </div>

      <div style={PANEL_STYLE}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className="eyebrow">
            Column #{frame.columnIndex + 1} Frequencies · {modeLabel} (tie-break a → z)
          </span>
          <span className="badge status-solved">
            Selected: {frame.selectedChar} ({frame.selectedCount}×)
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {frame.rankedEntries.map((entry) => (
            <FrequencyBarRow
              key={entry.char}
              entry={entry}
              maxCount={maxCount}
              totalSamples={frame.totalSamples}
              isWinner={entry.char === frame.selectedChar}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
