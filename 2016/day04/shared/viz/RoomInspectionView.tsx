import type { LetterFrequency, RoomTraceFrame } from '../index';

const PANEL_STYLE = {
  background: 'var(--surface-2, var(--bg))',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '0.85rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.65rem',
} as const;

const CODE_BOX_STYLE = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: '6px',
  padding: '0.5rem 0.7rem',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: '0.9rem',
  color: 'var(--text)',
  wordBreak: 'break-word',
} as const;

function FrequencyRow({ entry, maxCount }: { readonly entry: LetterFrequency; readonly maxCount: number }) {
  const widthPct = maxCount > 0 ? Math.max(8, Math.round((entry.count / maxCount) * 100)) : 0;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2rem 1fr 2.5rem', alignItems: 'center', gap: '0.5rem' }}>
      <code style={{ fontWeight: 700, color: 'var(--text)' }}>{entry.letter}</code>
      <div style={{ height: '12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '999px', overflow: 'hidden' }}>
        <div style={{ width: `${widthPct}%`, height: '100%', background: 'var(--accent)', borderRadius: '999px' }} />
      </div>
      <span style={{ fontSize: '0.8rem', textAlign: 'right', color: 'var(--text-muted, var(--muted))' }}>
        {entry.count}
      </span>
    </div>
  );
}

function ChecksumComparison({ frame }: { readonly frame: RoomTraceFrame }) {
  const verdictColor = frame.isReal ? 'var(--ok)' : 'var(--err)';
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', fontSize: '0.85rem' }}>
      <div>
        <span style={{ color: 'var(--text-muted, var(--muted))' }}>Expected: </span>
        <code style={{ fontWeight: 700, color: 'var(--accent)' }}>[{frame.expectedChecksum}]</code>
      </div>
      <div>
        <span style={{ color: 'var(--text-muted, var(--muted))' }}>Provided: </span>
        <code style={{ fontWeight: 700, color: verdictColor }}>[{frame.room.checksum}]</code>
      </div>
      <span className={`badge ${frame.isReal ? 'status-solved' : 'status-blocked'}`}>
        {frame.isReal ? 'Real Room' : 'Decoy'}
      </span>
    </div>
  );
}

function DecryptionBox({ frame }: { readonly frame: RoomTraceFrame }) {
  const shift = frame.room.sectorId % 26;
  const borderColor = frame.isMatch ? 'var(--gold)' : 'var(--border)';
  return (
    <div style={{ ...PANEL_STYLE, borderColor, borderWidth: frame.isMatch ? '2px' : '1px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <span className="eyebrow">Caesar Shift (+{shift} mod 26)</span>
        {frame.isMatch && (
          <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
            Target Match · Sector {frame.room.sectorId}
          </span>
        )}
      </div>
      <div style={CODE_BOX_STYLE}>{frame.decryptedName}</div>
    </div>
  );
}

/** Detailed room inspection panel showing frequencies, checksum match, and Caesar decryption. */
export function RoomInspectionView({ frame }: { readonly frame: RoomTraceFrame }) {
  const maxCount = frame.topLetters[0]?.count ?? 1;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={PANEL_STYLE}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className="eyebrow">Encrypted Room Name</span>
          <span className="badge">Sector {frame.room.sectorId}</span>
        </div>
        <div style={CODE_BOX_STYLE}>
          {frame.room.encryptedName}-{frame.room.sectorId}[{frame.room.checksum}]
        </div>
        <ChecksumComparison frame={frame} />
      </div>

      <div style={PANEL_STYLE}>
        <span className="eyebrow">Top Letter Frequencies (Tie-break: a → z)</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {frame.topLetters.map((entry) => (
            <FrequencyRow key={entry.letter} entry={entry} maxCount={maxCount} />
          ))}
        </div>
      </div>

      <DecryptionBox frame={frame} />
    </div>
  );
}
