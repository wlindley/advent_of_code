import type { ReactElement } from 'react';
import { formatCompactBigInt } from '../../../../shared/core';
import type { MicrowaveTraceStep } from '../index';

const RECENT_LIMIT = 8;

/** Formats a shortest button-press path as a compact recipe string. */
export function formatRecipe(step: MicrowaveTraceStep): string {
  if (step.path.length === 0) return '(initial 0)';
  return step.path.map((p) => p.buttonLabel).join('');
}

/** Light-mode KPI tile matching site metric grid tokens. */
export function renderMetricTile(label: string, value: string, highlight = false): ReactElement {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{label}</span>
      <strong className={highlight ? 'gold nowrap' : 'nowrap'}>{value}</strong>
    </div>
  );
}

/** Renders the fancy microwave button strip highlighting the active button. */
export function MicrowaveKeypad({
  labels,
  activeLabel,
}: {
  readonly labels: readonly string[];
  readonly activeLabel: string | null;
}) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
      {labels.map((label, idx) => {
        const active = label === activeLabel;
        return (
          <span
            key={`${label}-${idx}`}
            style={{
              padding: '0.35rem 0.65rem',
              borderRadius: '8px',
              border: active ? '2px solid var(--accent)' : '1px solid var(--border)',
              background: active ? 'var(--accent)' : 'var(--surface)',
              color: active ? '#ffffff' : 'var(--text)',
              fontFamily: 'monospace',
              fontWeight: 600,
              fontSize: '0.85rem',
            }}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}

/** Renders the rolling window of recently discovered microwave display values. */
export function RecentDiscoveriesTable({
  steps,
  activeIndex,
}: {
  readonly steps: readonly MicrowaveTraceStep[];
  readonly activeIndex: number;
}) {
  const start = Math.max(0, activeIndex - (RECENT_LIMIT - 1));
  const visible = steps.slice(start, activeIndex + 1);
  return (
    <div className="table-scroll">
      <table className="quality-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Depth</th>
            <th>Display</th>
            <th>Shortest Recipe</th>
            <th>Running Sum</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((s) => (
            <tr
              key={s.stepIndex}
              style={s.stepIndex === activeIndex ? { background: 'var(--bg)', fontWeight: 600 } : undefined}
            >
              <td className="nowrap">{s.discoveredCount}</td>
              <td className="nowrap">{s.depth}</td>
              <td className="nowrap"><code>{s.discoveredValue.toString()}</code></td>
              <td><code>{formatRecipe(s)}</code></td>
              <td className="nowrap">{formatCompactBigInt(s.runningSum)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
