import { GRID_SIZE, VAULT_X, VAULT_Y, type VaultTraceFrame } from '../index';

export interface VaultRoomViewProps {
  readonly frame: VaultTraceFrame;
}

const GRID_COORDS = [0, 1, 2, 3] as const;

function roomStyle(isAgent: boolean, isVault: boolean, isStart: boolean) {
  let background = 'var(--surface)';
  let color = 'var(--text)';
  let borderColor = 'var(--border)';

  if (isAgent) {
    background = isVault ? 'var(--ok)' : 'var(--accent)';
    color = 'var(--surface)';
    borderColor = background;
  } else if (isVault) {
    borderColor = 'var(--gold)';
    color = 'var(--gold)';
  } else if (isStart) {
    borderColor = 'var(--accent)';
  }

  return {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '56px',
    borderRadius: '8px',
    border: `2px solid ${borderColor}`,
    background,
    color,
    fontWeight: isAgent || isVault || isStart ? 700 : 500,
    fontVariantNumeric: 'tabular-nums',
  };
}

function VaultGrid({ frame }: VaultRoomViewProps) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${GRID_SIZE}, 64px)`, gap: '0.4rem' }}>
      {GRID_COORDS.map((y) =>
        GRID_COORDS.map((x) => {
          const isAgent = frame.x === x && frame.y === y;
          const isStart = x === 0 && y === 0;
          const isVault = x === VAULT_X && y === VAULT_Y;
          const tag = isAgent ? (isVault ? 'V ★' : '●') : isVault ? 'V' : isStart ? 'S' : '·';
          return (
            <div key={`${x},${y}`} style={roomStyle(isAgent, isVault, isStart)} title={`Room (${x}, ${y})`}>
              <span style={{ fontSize: '0.95rem', lineHeight: 1.1 }}>{tag}</span>
              <span style={{ fontSize: '0.68rem', opacity: isAgent ? 0.9 : 0.65 }}>
                {x},{y}
              </span>
            </div>
          );
        }),
      )}
    </div>
  );
}

function DoorBadge({ label, hexChar, open }: { readonly label: string; readonly hexChar: string; readonly open: boolean }) {
  return (
    <span
      className="badge"
      style={{
        borderColor: open ? 'var(--ok)' : 'var(--border)',
        color: open ? 'var(--ok)' : 'var(--muted)',
        background: 'var(--surface)',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      }}
    >
      {label}:{hexChar} {open ? 'open' : 'lock'}
    </span>
  );
}

function DoorCompass({ frame }: VaultRoomViewProps) {
  const [hU, hD, hL, hR] = frame.hashPrefix.split('');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.45rem' }}>
      <DoorBadge label="U" hexChar={hU ?? '?'} open={frame.doors.up} />
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
        <DoorBadge label="L" hexChar={hL ?? '?'} open={frame.doors.left} />
        <span
          style={{
            padding: '0.35rem 0.6rem',
            borderRadius: '6px',
            border: '1px solid var(--accent)',
            background: 'var(--surface)',
            color: 'var(--text)',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: '0.82rem',
            fontWeight: 700,
          }}
        >
          ({frame.x},{frame.y}) #{frame.hashPrefix}
        </span>
        <DoorBadge label="R" hexChar={hR ?? '?'} open={frame.doors.right} />
      </div>
      <DoorBadge label="D" hexChar={hD ?? '?'} open={frame.doors.down} />
    </div>
  );
}

function formatPathPreview(path: string): string {
  if (path.length === 0) return '(start)';
  if (path.length <= 72) return path;
  return `…${path.slice(-72)} (${path.length} steps)`;
}

/** Renders the 4x4 MD5 vault grid, active room door states, and current path preview. */
export function VaultRoomView({ frame }: VaultRoomViewProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
        padding: '0.85rem',
        borderRadius: '8px',
        border: '1px solid var(--border)',
        background: 'var(--bg)',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'center', justifyContent: 'space-around' }}>
        <VaultGrid frame={frame} />
        <DoorCompass frame={frame} />
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.25rem',
          padding: '0.55rem 0.7rem',
          borderRadius: '6px',
          border: '1px solid var(--border)',
          background: 'var(--surface)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
          <span className="muted">Path so far (step {frame.step} / {frame.totalSteps})</span>
          <span className="muted">{frame.direction ? `Entered via ${frame.direction}` : 'Initial room'}</span>
        </div>
        <code style={{ fontSize: '0.85rem', color: 'var(--text)', wordBreak: 'break-all' }}>
          {formatPathPreview(frame.pathSoFar)}
        </code>
      </div>
    </div>
  );
}
