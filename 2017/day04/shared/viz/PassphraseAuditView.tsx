import type { CSSProperties } from 'react';
import type { PassphraseCheck, PassphraseTraceFrame } from '../index';

export interface PassphraseAuditViewProps {
  readonly frame: PassphraseTraceFrame;
}

const FEED_STYLE: CSSProperties = {
  border: '1px solid var(--border)',
  borderRadius: '8px',
  background: 'var(--surface)',
  maxHeight: '420px',
  overflowY: 'auto',
};

const TRACK_STYLE: CSSProperties = {
  display: 'flex',
  width: '100%',
  height: '10px',
  borderRadius: '999px',
  background: 'var(--border)',
  overflow: 'hidden',
};

const WORD_PILL: CSSProperties = {
  display: 'inline-block',
  padding: '0.12rem 0.45rem',
  borderRadius: '6px',
  border: '1px solid var(--border)',
  background: 'var(--bg)',
  color: 'var(--text)',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: '0.82rem',
};

const COLLISION_PILL: CSSProperties = {
  ...WORD_PILL,
  borderColor: 'var(--err)',
  color: 'var(--err)',
  background: 'color-mix(in srgb, var(--err) 12%, var(--surface))',
  fontWeight: 700,
};

function AuditRow({
  check, isActive, showCanonicalKey,
}: { readonly check: PassphraseCheck; readonly isActive: boolean; readonly showCanonicalKey: boolean }) {
  const rowStyle: CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '0.45rem',
    padding: '0.5rem 0.7rem',
    borderBottom: '1px solid var(--border)',
    background: isActive ? 'color-mix(in srgb, var(--accent) 7%, var(--surface))' : 'var(--surface)',
    boxShadow: isActive ? 'inset 3px 0 0 var(--accent)' : undefined,
  };
  return (
    <div style={rowStyle}>
      <span className="muted nowrap" style={{ fontSize: '0.78rem', minWidth: '3rem' }}>
        #{check.lineIndex + 1}
      </span>
      <span
        className="badge"
        style={{
          borderColor: check.valid ? 'var(--ok)' : 'var(--err)',
          color: check.valid ? 'var(--ok)' : 'var(--err)',
          minWidth: '4.6rem',
          textAlign: 'center',
        }}
      >
        {check.valid ? 'VALID' : 'REJECTED'}
      </span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', flex: 1 }}>
        {check.words.map((word, idx) => (
          <span key={idx} style={check.collisionIndices.includes(idx) ? COLLISION_PILL : WORD_PILL}>
            {word}
          </span>
        ))}
      </div>
      {showCanonicalKey && !check.valid && check.collisionKey !== null && (
        <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
          key: {check.collisionKey}
        </span>
      )}
    </div>
  );
}

/** Light-mode audit progress bar and recent passphrase feed highlighting word collisions. */
export function PassphraseAuditView({ frame }: PassphraseAuditViewProps) {
  const validPct = (frame.validCount / frame.totalPhrases) * 100;
  const invalidPct = (frame.invalidCount / frame.totalPhrases) * 100;
  const activeLine = frame.activeCheck === null ? -1 : frame.activeCheck.lineIndex;
  const showCanonicalKey = frame.mode === 'anagram-canonical';

  return (
    <div className="stack">
      <div style={TRACK_STYLE} role="img" aria-label={`Audit progress: ${frame.validCount} valid, ${frame.invalidCount} rejected`}>
        <div style={{ width: `${validPct}%`, background: 'var(--ok)', transition: 'width 0.15s ease' }} />
        <div style={{ width: `${invalidPct}%`, background: 'var(--err)', transition: 'width 0.15s ease' }} />
      </div>
      <div style={FEED_STYLE}>
        {frame.recentChecks.length === 0 ? (
          <p className="muted" style={{ margin: 0, padding: '0.85rem' }}>
            Press Play or Step Forward to begin auditing passphrases.
          </p>
        ) : (
          frame.recentChecks.map((check) => (
            <AuditRow
              key={check.lineIndex}
              check={check}
              isActive={check.lineIndex === activeLine}
              showCanonicalKey={showCanonicalKey}
            />
          ))
        )}
      </div>
    </div>
  );
}
