import {
  COMPOUND_NAMES,
  type CompoundCheck,
  type CompoundName,
  type MfcsamPolicy,
} from '../index';

export interface MfcsamTapeViewProps {
  readonly checks: readonly CompoundCheck[];
  readonly policy: MfcsamPolicy;
  readonly target: Readonly<Record<CompoundName, number>>;
}

const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';

function badgeStyle(color: string, borderColor: string) {
  return {
    color,
    borderColor,
    fontFamily: MONO_FONT,
  } as const;
}

function CompoundCard({
  compound,
  policy,
  targetValue,
  check,
}: {
  readonly compound: CompoundName;
  readonly policy: MfcsamPolicy;
  readonly targetValue: number;
  readonly check: CompoundCheck | undefined;
}) {
  const op = policy.operatorFor(compound);
  const statusColor = check === undefined ? 'var(--muted)' : check.matched ? 'var(--ok)' : 'var(--err)';
  const statusLabel = check === undefined ? '?' : check.matched ? 'PASS' : 'FAIL';
  const cardStyle = {
    border: check === undefined ? '1px solid var(--border)' : `2px solid ${statusColor}`,
    borderRadius: '8px',
    background: check === undefined ? 'var(--bg)' : 'var(--surface)',
    padding: '0.55rem 0.65rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  } as const;

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.35rem' }}>
        <strong style={{ color: 'var(--text)', fontSize: '0.88rem' }}>{compound}</strong>
        <span className="badge" style={badgeStyle(statusColor, statusColor)}>
          {statusLabel}
        </span>
      </div>
      <div style={{ fontFamily: MONO_FONT, fontSize: '0.82rem', color: 'var(--accent)', fontWeight: 600 }}>
        {`MFCSAM ${op} ${targetValue}`}
      </div>
      <div style={{ fontFamily: MONO_FONT, fontSize: '0.8rem', color: statusColor }}>
        {check === undefined ? 'Remembered: —' : `Remembered: ${check.actual}`}
      </div>
    </div>
  );
}

/** 10-compound MFCSAM ticker tape highlighting remembered facts for the active Aunt Sue. */
export function MfcsamTapeView({ checks, policy, target }: MfcsamTapeViewProps) {
  const checkByCompound = new Map<CompoundName, CompoundCheck>();
  for (const check of checks) checkByCompound.set(check.compound, check);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
      <span className="eyebrow">MFCSAM Compound Ticker Tape</span>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))',
          gap: '0.55rem',
        }}
      >
        {COMPOUND_NAMES.map((compound) => (
          <CompoundCard
            key={compound}
            compound={compound}
            policy={policy}
            targetValue={target[compound]}
            check={checkByCompound.get(compound)}
          />
        ))}
      </div>
    </div>
  );
}
