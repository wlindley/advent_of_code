import type { CSSProperties } from 'react';
import type { DiscChildSummary, TowerTraceFrame } from '../index';

export interface TowerDiscViewProps {
  readonly frame: TowerTraceFrame;
}

const PANEL_STYLE: CSSProperties = {
  border: '1px solid var(--border)',
  borderRadius: '8px',
  background: 'var(--surface)',
  padding: '0.85rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.65rem',
};

const CRUMB_STYLE: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '0.15rem 0.5rem',
  borderRadius: '999px',
  border: '1px solid var(--border)',
  background: 'var(--bg)',
  fontSize: '0.78rem',
  fontWeight: 600,
};

function findExpectedSubtreeWeight(children: readonly DiscChildSummary[]): number | null {
  const balanced = children.find((child) => !child.isOutlier);
  return balanced === undefined ? null : balanced.subtreeWeight;
}

function barColor(child: DiscChildSummary, hasOutlier: boolean): string {
  if (child.isOutlier) return 'var(--err)';
  return hasOutlier ? 'var(--ok)' : 'var(--accent)';
}

function formatDeltaTag(child: DiscChildSummary, expectedWeight: number | null): string | null {
  if (!child.isOutlier || expectedWeight === null) return null;
  const diff = child.subtreeWeight - expectedWeight;
  const signed = diff >= 0 ? `+${diff}` : String(diff);
  return `outlier (${signed})`;
}

/** Light-mode breadcrumb trail and horizontal disc weight comparison view. */
export function TowerDiscView({ frame }: TowerDiscViewProps) {
  const maxSubtree = Math.max(1, ...frame.children.map((c) => c.subtreeWeight));
  const hasOutlier = frame.children.some((c) => c.isOutlier);
  const expectedWeight = hasOutlier ? findExpectedSubtreeWeight(frame.children) : null;

  return (
    <div className="stack">
      <div className="chart-legend" aria-label="Traversal breadcrumb trail">
        <span className="muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>Path:</span>
        {frame.pathSoFar.map((name, idx) => {
          const isCurrent = idx === frame.pathSoFar.length - 1;
          return (
            <span key={`${name}-${idx}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              {idx > 0 && <span className="muted">→</span>}
              <span style={isCurrent ? { ...CRUMB_STYLE, borderColor: 'var(--gold)', color: 'var(--gold)' } : CRUMB_STYLE}>
                {name}
              </span>
            </span>
          );
        })}
      </div>

      <div style={PANEL_STYLE}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
          <strong style={{ fontSize: '0.96rem', color: 'var(--text)' }}>
            <code>{frame.focusName}</code> ({frame.focusWeight.toLocaleString()}) · total {frame.focusSubtreeWeight.toLocaleString()}
          </strong>
          <span className="muted nowrap" style={{ fontSize: '0.8rem' }}>
            {frame.children.length === 0 ? 'Leaf program (no supported disc)' : `${frame.children.length} supported subtowers`}
          </span>
        </div>

        {frame.children.length === 0 ? (
          <p className="muted" style={{ margin: 0, fontSize: '0.84rem' }}>
            No child programs rest on <code>{frame.focusName}</code>.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {frame.children.map((child) => {
              const widthPct = Math.max(8, Math.round((child.subtreeWeight / maxSubtree) * 100));
              const deltaTag = formatDeltaTag(child, expectedWeight);
              const color = barColor(child, hasOutlier);
              return (
                <div key={child.name} style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem', fontSize: '0.82rem' }}>
                    <span style={{ fontWeight: 600, color: child.isOutlier ? 'var(--err)' : 'var(--text)' }}>
                      <code>{child.name}</code> ({child.ownWeight.toLocaleString()})
                      {deltaTag !== null && <span style={{ marginLeft: '0.45rem', color: 'var(--err)' }}>{deltaTag}</span>}
                    </span>
                    <span className="muted nowrap">total {child.subtreeWeight.toLocaleString()}</span>
                  </div>
                  <div style={{ height: 10, borderRadius: 999, background: 'var(--bg)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                    <div style={{ width: `${widthPct}%`, height: '100%', background: color, borderRadius: 999 }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
