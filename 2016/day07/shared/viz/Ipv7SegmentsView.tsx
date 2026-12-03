import type { IpSegment, Ipv7Mode, Ipv7TraceFrame } from '../index';

interface TextRun {
  readonly text: string;
  readonly highlighted: boolean;
}

const PANEL_STYLE = {
  background: 'var(--surface-2, var(--bg))',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '0.85rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.7rem',
} as const;

function buildHighlightRuns(text: string, patterns: readonly string[]): readonly TextRun[] {
  const mask = new Array<boolean>(text.length).fill(false);
  for (const pattern of patterns) {
    let pos = text.indexOf(pattern);
    while (pos !== -1) {
      for (let k = 0; k < pattern.length; k += 1) {
        mask[pos + k] = true;
      }
      pos = text.indexOf(pattern, pos + 1);
    }
  }
  const runs: TextRun[] = [];
  let start = 0;
  while (start < text.length) {
    const active = mask[start]!;
    let end = start + 1;
    while (end < text.length && mask[end] === active) {
      end += 1;
    }
    runs.push({ text: text.slice(start, end), highlighted: active });
    start = end;
  }
  return runs;
}

function resolveHighlightColor(kind: IpSegment['kind'], mode: Ipv7Mode, supported: boolean): string {
  if (kind === 'hypernet' && mode === 'tls') return 'var(--err)';
  if (supported) return 'var(--ok)';
  return 'var(--gold)';
}

function SegmentPill({
  segment,
  patterns,
  mode,
  supported,
}: {
  readonly segment: IpSegment;
  readonly patterns: readonly string[];
  readonly mode: Ipv7Mode;
  readonly supported: boolean;
}) {
  const runs = buildHighlightRuns(segment.text, patterns);
  const hasMatch = runs.some((run) => run.highlighted);
  const accentColor = resolveHighlightColor(segment.kind, mode, supported);
  const borderColor = hasMatch ? accentColor : segment.kind === 'hypernet' ? 'var(--accent)' : 'var(--border)';

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        gap: '0.2rem',
        padding: '0.4rem 0.6rem',
        borderRadius: '8px',
        border: `1.5px ${segment.kind === 'hypernet' ? 'dashed' : 'solid'} ${borderColor}`,
        background: segment.kind === 'hypernet' ? 'var(--surface-2, var(--bg))' : 'var(--surface)',
      }}
    >
      <span style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-muted, var(--muted))' }}>
        {segment.kind === 'hypernet' ? '[HYPERNET]' : 'SUPERNET'}
      </span>
      <code style={{ fontSize: '0.95rem', color: 'var(--text)', wordBreak: 'break-all' }}>
        {segment.kind === 'hypernet' ? '[' : ''}
        {runs.map((run, idx) =>
          run.highlighted ? (
            <mark
              key={idx}
              style={{
                background: 'transparent',
                color: accentColor,
                fontWeight: 700,
                textDecoration: 'underline',
                textDecorationThickness: '2px',
              }}
            >
              {run.text}
            </mark>
          ) : (
            <span key={idx}>{run.text}</span>
          ),
        )}
        {segment.kind === 'hypernet' ? ']' : ''}
      </code>
    </div>
  );
}

/** Renders parsed supernet/hypernet segments and matched pattern highlights for an IPv7 trace frame. */
export function Ipv7SegmentsView({
  frame,
  mode,
}: {
  readonly frame: Ipv7TraceFrame;
  readonly mode: Ipv7Mode;
}) {
  const { evaluation, address } = frame;
  const statusClass = evaluation.supported ? 'badge status-solved' : 'badge status-blocked';

  return (
    <div style={PANEL_STYLE}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <span className="eyebrow">
          IPv7 Segments ({address.segments.length} parts)
        </span>
        <span className={statusClass}>
          {evaluation.supported ? 'Supported' : 'Rejected'}
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'flex-start' }}>
        {address.segments.map((segment, idx) => (
          <SegmentPill
            key={idx}
            segment={segment}
            patterns={segment.kind === 'supernet' ? evaluation.supernetMatches : evaluation.hypernetMatches}
            mode={mode}
            supported={evaluation.supported}
          />
        ))}
      </div>

      <div style={{ fontSize: '0.88rem', color: 'var(--text)' }}>
        <strong>Reason:</strong> {evaluation.reason}
      </div>
    </div>
  );
}
