import type { DoorTraceFrame, HitStatus, PasswordPolicyMode } from '../index';

const PANEL_STYLE = {
  background: 'var(--surface-2, var(--bg))',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '0.85rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.65rem',
} as const;

const MONO_BOX_STYLE = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: '6px',
  padding: '0.5rem 0.7rem',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: '0.92rem',
  color: 'var(--text)',
  wordBreak: 'break-all',
} as const;

const STATUS_BADGE_MAP: Record<HitStatus, { readonly label: string; readonly color: string }> = {
  init: { label: 'Ready', color: 'var(--text-muted, var(--muted))' },
  accepted: { label: 'Locked', color: 'var(--ok)' },
  'ignored-range': { label: 'Out of range', color: 'var(--err)' },
  'ignored-filled': { label: 'Already filled', color: 'var(--warn)' },
};

function SlotTile({
  value,
  slotIndex,
  isTarget,
  status,
}: {
  readonly value: string | null;
  readonly slotIndex: number;
  readonly isTarget: boolean;
  readonly status: HitStatus;
}) {
  const borderColor = isTarget
    ? status === 'accepted'
      ? 'var(--ok)'
      : 'var(--warn)'
    : value !== null
      ? 'var(--accent)'
      : 'var(--border)';

  return (
    <div
      style={{
        border: `2px solid ${borderColor}`,
        background: 'var(--surface)',
        borderRadius: '8px',
        padding: '0.5rem 0.25rem',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.2rem',
      }}
    >
      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted, var(--muted))' }}>
        #{slotIndex}
      </span>
      <code style={{ fontSize: '1.35rem', fontWeight: 700, color: value !== null ? 'var(--text)' : 'var(--text-muted, var(--muted))' }}>
        {value ?? '_'}
      </code>
    </div>
  );
}

function HighlightedHash({ hashHex, mode }: { readonly hashHex: string; readonly mode: PasswordPolicyMode }) {
  const prefix = hashHex.slice(0, 5);
  const nibble6 = hashHex.slice(5, 6);
  const nibble7 = hashHex.slice(6, 7);
  const rest = hashHex.slice(7);
  return (
    <div style={MONO_BOX_STYLE}>
      <span style={{ color: 'var(--ok)', fontWeight: 700 }}>{prefix}</span>
      <span style={{ color: 'var(--accent)', fontWeight: 700, textDecoration: 'underline' }} title="6th hex digit">
        {nibble6}
      </span>
      <span
        style={{
          color: mode === 'positional' ? 'var(--gold)' : 'var(--text)',
          fontWeight: mode === 'positional' ? 700 : 400,
          textDecoration: mode === 'positional' ? 'underline' : 'none',
        }}
        title="7th hex digit"
      >
        {nibble7}
      </span>
      <span style={{ color: 'var(--text-muted, var(--muted))' }}>{rest}</span>
    </div>
  );
}

function MatchDetailsPanel({ frame, mode }: { readonly frame: DoorTraceFrame; readonly mode: PasswordPolicyMode }) {
  const badge = STATUS_BADGE_MAP[frame.status];
  return (
    <div style={PANEL_STYLE}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <span className="eyebrow">MD5 Digest Match</span>
        <span className="badge" style={{ borderColor: badge.color, color: badge.color }}>
          {badge.label}
        </span>
      </div>
      {frame.hashHex === null || frame.candidateInput === null ? (
        <div style={MONO_BOX_STYLE}>
          Waiting for first hash with 5 leading zeros...
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.85rem' }}>
            <span>
              <span style={{ color: 'var(--text-muted, var(--muted))' }}>Input: </span>
              <code style={{ fontWeight: 700, color: 'var(--text)' }}>{frame.candidateInput}</code>
            </span>
            <span>
              <span style={{ color: 'var(--text-muted, var(--muted))' }}>Index: </span>
              <code style={{ color: 'var(--text)' }}>{frame.index?.toLocaleString()}</code>
            </span>
            <span>
              <span style={{ color: 'var(--text-muted, var(--muted))' }}>Target Slot: </span>
              <code style={{ fontWeight: 700, color: 'var(--accent)' }}>#{frame.position}</code>
            </span>
            <span>
              <span style={{ color: 'var(--text-muted, var(--muted))' }}>Char: </span>
              <code style={{ fontWeight: 700, color: 'var(--gold)' }}>{frame.char}</code>
            </span>
          </div>
          <HighlightedHash hashHex={frame.hashHex} mode={mode} />
        </>
      )}
    </div>
  );
}

/** Displays password slots, matched candidate input, and highlighted MD5 digest for a trace frame. */
export function PasswordSlotsView({
  frame,
  mode,
}: {
  readonly frame: DoorTraceFrame;
  readonly mode: PasswordPolicyMode;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={PANEL_STYLE}>
        <span className="eyebrow">Password Slots ({frame.filledCount} / {frame.slots.length} locked)</span>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${frame.slots.length}, minmax(2.4rem, 1fr))`,
            gap: '0.45rem',
          }}
        >
          {frame.slots.map((value, slotIndex) => (
            <SlotTile
              key={slotIndex}
              value={value}
              slotIndex={slotIndex}
              isTarget={frame.position === slotIndex}
              status={frame.status}
            />
          ))}
        </div>
      </div>
      <MatchDetailsPanel frame={frame} mode={mode} />
    </div>
  );
}
