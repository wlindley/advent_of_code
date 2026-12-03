import type { DiscFrameState, SculptureTraceFrame } from '../index';

export interface DiscShaftViewProps {
  readonly frame: SculptureTraceFrame;
}

const MAX_RENDERED_SLOTS = 24;

function slotCellStyle(slotIndex: number, disc: DiscFrameState) {
  const isCurrent = slotIndex === disc.currentPosition;
  const isOpenNotch = slotIndex === 0;
  let background = 'var(--surface)';
  let color = 'var(--muted)';
  let borderColor = 'var(--border)';

  if (disc.capsuleAtDisc && isCurrent) {
    background = 'var(--ok)';
    color = 'var(--surface)';
    borderColor = 'var(--ok)';
  } else if (isCurrent) {
    background = disc.aligned ? 'var(--accent)' : 'var(--gold)';
    color = 'var(--surface)';
    borderColor = background;
  } else if (isOpenNotch) {
    borderColor = 'var(--accent)';
    color = 'var(--accent)';
  }

  return {
    minWidth: '1.7rem',
    padding: '0.18rem 0.25rem',
    borderRadius: '4px',
    border: `1px solid ${borderColor}`,
    background,
    color,
    fontSize: '0.74rem',
    fontWeight: isCurrent || isOpenNotch ? 700 : 500,
    textAlign: 'center' as const,
    fontVariantNumeric: 'tabular-nums',
  };
}

function DiscSlotTrack({ disc }: { readonly disc: DiscFrameState }) {
  if (disc.positions > MAX_RENDERED_SLOTS) {
    const pct = Math.max(2, Math.round(((disc.currentPosition + 1) / disc.positions) * 100));
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
        <div style={{ flex: 1, height: '8px', borderRadius: '999px', background: 'var(--border)', overflow: 'hidden' }}>
          <div
            style={{
              width: `${pct}%`,
              height: '100%',
              background: disc.capsuleAtDisc ? 'var(--ok)' : 'var(--accent)',
            }}
          />
        </div>
        <span className="muted nowrap" style={{ fontSize: '0.76rem' }}>
          slot {disc.currentPosition} / {disc.positions}
        </span>
      </div>
    );
  }

  const slots = Array.from({ length: disc.positions }, (_, idx) => idx);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', alignItems: 'center' }}>
      {slots.map((slot) => (
        <span key={slot} style={slotCellStyle(slot, disc)} title={`Slot ${slot}`}>
          {disc.capsuleAtDisc && slot === 0 ? '● 0' : slot}
        </span>
      ))}
    </div>
  );
}

function discRowStyle(disc: DiscFrameState) {
  return {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.45rem',
    padding: '0.65rem 0.75rem',
    borderRadius: '8px',
    border: `1px solid ${disc.capsuleAtDisc ? 'var(--ok)' : disc.aligned ? 'var(--accent)' : 'var(--border)'}`,
    background: 'var(--surface)',
  };
}

function DiscRow({ disc }: { readonly disc: DiscFrameState }) {
  const statusLabel = disc.capsuleAtDisc
    ? 'Capsule drops through slot 0'
    : disc.aligned
      ? 'Slot 0 aligned'
      : `At slot ${disc.currentPosition}`;

  return (
    <div style={discRowStyle(disc)}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.45rem', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <strong style={{ color: 'var(--text)' }}>Disc #{disc.discId}</strong>
          <span className="badge">
            t ≡ {disc.remainder.toString()} (mod {disc.positions})
          </span>
          <span className="muted" style={{ fontSize: '0.78rem' }}>
            t=0 → pos {disc.startPosition}
          </span>
        </div>
        <span className={disc.capsuleAtDisc ? 'badge status-solved' : 'badge'} style={disc.aligned && !disc.capsuleAtDisc ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : undefined}>
          {statusLabel}
        </span>
      </div>
      <DiscSlotTrack disc={disc} />
    </div>
  );
}

/** Renders the vertical stack of kinetic discs, CRT congruences, and capsule drop position. */
export function DiscShaftView({ frame }: DiscShaftViewProps) {
  const hopperText =
    frame.capsuleDepth === 0
      ? `Button pressed at t = ${frame.pressTime.toString()} — capsule released from hopper`
      : `t + ${frame.capsuleDepth} = ${frame.currentTime.toString()} — capsule passing Disc #${frame.capsuleDepth} slot 0`;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.6rem',
        padding: '0.85rem',
        borderRadius: '8px',
        border: '1px solid var(--border)',
        background: 'var(--bg)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
        <span style={{ color: 'var(--text)', fontWeight: 600 }}>{hopperText}</span>
        <span className="muted nowrap">
          Depth {frame.capsuleDepth} / {frame.totalDiscs}
        </span>
      </div>
      {frame.discs.map((disc) => (
        <DiscRow key={disc.discId} disc={disc} />
      ))}
    </div>
  );
}
