import type { MiningFrame } from '../types';

export interface MinerDigestViewProps {
  readonly secretKey: string;
  readonly frame: MiningFrame;
  readonly frames: readonly MiningFrame[];
  readonly currentStep: number;
}

function renderDigestChars(frame: MiningFrame) {
  const zeroColor = frame.found ? 'var(--ok)' : 'var(--gold)';
  const chars = frame.digest.split('');
  return chars.map((ch, idx) => {
    const isLeadingZero = idx < frame.leadingZeros;
    const isInTarget = idx < frame.targetZeros;
    return (
      <span
        key={idx}
        style={{
          display: 'inline-block',
          minWidth: '1.1ch',
          textAlign: 'center',
          fontWeight: isLeadingZero || isInTarget ? 700 : 400,
          color: isLeadingZero ? zeroColor : isInTarget ? 'var(--accent)' : 'var(--text)',
          background: isInTarget ? 'var(--bg)' : 'transparent',
          borderBottom: isInTarget ? `2px solid ${frame.found ? 'var(--ok)' : 'var(--accent)'}` : 'none',
          borderRadius: '3px',
        }}
      >
        {ch}
      </span>
    );
  });
}

function MilestoneRow({ item, active }: { readonly item: MiningFrame; readonly active: boolean }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.35rem 0.6rem',
        borderRadius: '6px',
        border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
        background: active ? 'var(--bg)' : 'var(--surface)',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: '0.82rem',
      }}
    >
      <span>
        <strong>#{item.nonce.toLocaleString()}</strong>
      </span>
      <span style={{ color: item.found ? 'var(--ok)' : 'var(--gold)', fontWeight: 600 }}>
        {item.leadingZeros} zero{item.leadingZeros === 1 ? '' : 's'}
        {item.found ? ' (MATCH)' : ''}
      </span>
      <span style={{ color: 'var(--muted)' }}>{item.digest.slice(0, 12)}…</span>
    </div>
  );
}

/** Renders the live candidate string, bracketed MD5 hex digest, and milestone ladder. */
export function MinerDigestView({ secretKey, frame, frames, currentStep }: MinerDigestViewProps) {
  const digestChars = renderDigestChars(frame);
  return (
    <div className="stack">
      <div
        style={{
          border: `1px solid ${frame.found ? 'var(--ok)' : 'var(--border)'}`,
          borderRadius: '8px',
          padding: '0.85rem 1rem',
          background: 'var(--surface)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.65rem',
        }}
      >
        <div>
          <span className="eyebrow">Candidate Input (Key + Nonce)</span>
          <code style={{ fontSize: '1.05rem', color: 'var(--text)' }}>
            {secretKey}
            <strong style={{ color: 'var(--accent)' }}>{frame.nonce}</strong>
          </code>
        </div>
        <div>
          <span className="eyebrow">
            MD5 Digest (Target Bracketed: {frame.targetZeros} Leading Hex Zeros)
          </span>
          <code style={{ fontSize: '1.05rem', letterSpacing: '0.04em', wordBreak: 'break-all' }}>
            [{digestChars.slice(0, frame.targetZeros)}]
            {digestChars.slice(frame.targetZeros)}
          </code>
        </div>
      </div>

      <div
        style={{
          border: '1px solid var(--border)',
          borderRadius: '8px',
          padding: '0.75rem',
          background: 'var(--surface)',
        }}
      >
        <span className="eyebrow" style={{ marginBottom: '0.45rem' }}>
          Milestone Progression ({frames.length} Recorded Frames)
        </span>
        <div style={{ maxHeight: '210px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {frames.map((item, idx) => (
            <MilestoneRow key={`${item.stepIndex}-${item.nonce}`} item={item} active={idx === currentStep} />
          ))}
        </div>
      </div>
    </div>
  );
}
