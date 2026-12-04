import type { RuleCheck, StringEvaluation } from '../types';

export interface StringInspectionViewProps {
  readonly evaluation: StringEvaluation;
}

type HighlightState = 'ok' | 'err' | 'neutral';

function buildCharHighlights(checks: readonly RuleCheck[], length: number): readonly HighlightState[] {
  const states: HighlightState[] = Array.from({ length }, () => 'neutral');
  for (const check of checks) {
    for (const idx of check.highlightIndices) {
      if (idx >= 0 && idx < length && states[idx] !== 'err') {
        states[idx] = check.kind;
      }
    }
  }
  return states;
}

function tileColor(state: HighlightState): string {
  if (state === 'err') return 'var(--err)';
  if (state === 'ok') return 'var(--ok)';
  return 'var(--border)';
}

function CharacterTile({ ch, idx, state }: { readonly ch: string; readonly idx: number; readonly state: HighlightState }) {
  const accent = tileColor(state);
  const isHighlighted = state !== 'neutral';
  return (
    <span
      title={`Index ${idx}: '${ch}'`}
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        minWidth: '1.75rem',
        padding: '0.2rem 0.25rem',
        borderRadius: '6px',
        border: `1.5px solid ${accent}`,
        background: isHighlighted ? 'var(--bg)' : 'var(--surface)',
        color: isHighlighted ? accent : 'var(--text)',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        fontWeight: isHighlighted ? 700 : 500,
        fontSize: '0.98rem',
        lineHeight: 1.2,
      }}
    >
      <span>{ch}</span>
      <span style={{ fontSize: '0.62rem', color: 'var(--muted)', fontWeight: 400 }}>{idx}</span>
    </span>
  );
}

function RuleCheckCard({ check }: { readonly check: RuleCheck }) {
  const statusColor = check.passed ? 'var(--ok)' : 'var(--err)';
  return (
    <div
      style={{
        border: `1px solid ${check.passed ? 'var(--border)' : 'var(--err)'}`,
        borderRadius: '8px',
        padding: '0.6rem 0.75rem',
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.25rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <strong style={{ fontSize: '0.88rem', color: 'var(--text)' }}>{check.name}</strong>
        <span className="badge" style={{ borderColor: statusColor, color: statusColor }}>
          {check.passed ? 'PASS' : 'FAIL'}
        </span>
      </div>
      <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{check.detail}</span>
    </div>
  );
}

/** Renders character-level rule highlights and rule checklist cards for one string evaluation. */
export function StringInspectionView({ evaluation }: StringInspectionViewProps) {
  const states = buildCharHighlights(evaluation.checks, evaluation.value.length);
  const verdictColor = evaluation.nice ? 'var(--ok)' : 'var(--err)';

  return (
    <div className="stack">
      <div
        style={{
          border: `1px solid ${verdictColor}`,
          borderRadius: '8px',
          padding: '0.85rem 1rem',
          background: 'var(--surface)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.65rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
          <span className="eyebrow">Candidate String ({evaluation.value.length} chars)</span>
          <span className="badge" style={{ borderColor: verdictColor, color: verdictColor }}>
            {evaluation.nice ? 'NICE' : 'NAUGHTY'}
          </span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
          {evaluation.value.split('').map((ch, idx) => (
            <CharacterTile key={idx} ch={ch} idx={idx} state={states[idx]!} />
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.6rem' }}>
        {evaluation.checks.map((check) => (
          <RuleCheckCard key={check.name} check={check} />
        ))}
      </div>
    </div>
  );
}
