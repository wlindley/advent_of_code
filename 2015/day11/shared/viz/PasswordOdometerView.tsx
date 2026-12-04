import type { PasswordAudit } from '../types';

export interface PasswordOdometerViewProps {
  readonly audit: PasswordAudit;
}

const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';

const PANEL_STYLE = {
  border: '1px solid var(--border)',
  borderRadius: '8px',
  background: 'var(--surface)',
  padding: '0.75rem 0.9rem',
} as const;

function isStraightIndex(index: number, straightStart: number | null): boolean {
  return straightStart !== null && index >= straightStart && index <= straightStart + 2;
}

function isPairIndex(index: number, pairStarts: readonly number[]): boolean {
  return pairStarts.some((start) => index === start || index === start + 1);
}

function tileColor(forbidden: boolean, pair: boolean, straight: boolean): string {
  if (forbidden) return 'var(--err)';
  if (pair) return 'var(--gold)';
  if (straight) return 'var(--accent)';
  return 'var(--text)';
}

function OdometerSlot({
  char,
  index,
  audit,
}: {
  readonly char: string;
  readonly index: number;
  readonly audit: PasswordAudit;
}) {
  const forbidden = audit.forbiddenIndices.includes(index);
  const straight = isStraightIndex(index, audit.straightStart);
  const pair = isPairIndex(index, audit.pairStarts);
  const color = tileColor(forbidden, pair, straight);
  const roleLabel = forbidden ? 'i/o/l' : pair ? 'pair' : straight ? 'abc' : '·';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.2rem',
        minWidth: '2.6rem',
        padding: '0.45rem 0.4rem',
        borderRadius: '8px',
        border: `2px solid ${forbidden || pair ? color : 'var(--border)'}`,
        borderBottom: straight ? '4px solid var(--accent)' : `2px solid ${forbidden || pair ? color : 'var(--border)'}`,
        background: 'var(--bg)',
        fontFamily: MONO_FONT,
      }}
    >
      <span style={{ fontSize: '0.68rem', color: 'var(--muted)' }}>#{index}</span>
      <strong style={{ fontSize: '1.45rem', lineHeight: 1.1, color }}>{char}</strong>
      <span style={{ fontSize: '0.7rem', fontWeight: 700, color: roleLabel === '·' ? 'var(--muted)' : color }}>
        {roleLabel}
      </span>
    </div>
  );
}

function PolicyPill({ label, passed, detail }: { readonly label: string; readonly passed: boolean; readonly detail?: string }) {
  const color = passed ? 'var(--ok)' : 'var(--err)';
  return (
    <span className="badge" style={{ borderColor: color, color, background: 'var(--bg)' }}>
      {passed ? '✓' : '✕'} {label}
      {detail === undefined ? '' : ` (${detail})`}
    </span>
  );
}

/** Displays the 8-slot password odometer with straight, pair, and forbidden-letter highlights. */
export function PasswordOdometerView({ audit }: PasswordOdometerViewProps) {
  const statusColor = audit.isValid ? 'var(--ok)' : 'var(--muted)';
  return (
    <div style={PANEL_STYLE}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
        <strong>Odometer Policy Audit</strong>
        <span className="badge" style={{ borderColor: statusColor, color: statusColor, fontFamily: MONO_FONT }}>
          {audit.isValid ? 'VALID PASSWORD' : 'SEARCHING'}
        </span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', justifyContent: 'center', marginBottom: '0.7rem' }}>
        {audit.password.split('').map((char, index) => (
          <OdometerSlot key={index} char={char} index={index} audit={audit} />
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', justifyContent: 'center' }}>
        <PolicyPill
          label="Increasing straight"
          passed={audit.hasStraight}
          detail={audit.straightStart === null ? undefined : audit.password.slice(audit.straightStart, audit.straightStart + 3)}
        />
        <PolicyPill label="No i / o / l" passed={audit.hasNoForbidden} />
        <PolicyPill label="2 distinct pairs" passed={audit.hasTwoDistinctPairs} detail={`${audit.pairStarts.length}/2`} />
      </div>
    </div>
  );
}
