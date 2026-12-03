import { formatInstruction, type DuetInstruction, type DuetTraceFrame, type VmSnapshot, type VmStatus } from '../index';

export interface DuetStageViewProps {
  readonly instructions: readonly DuetInstruction[];
  readonly frame: DuetTraceFrame;
  readonly isFinal: boolean;
}

const STATUS_CLASS: Record<VmStatus, string> = {
  running: 'badge',
  waiting: 'badge status-in_progress',
  halted: 'badge status-pending',
  recovered: 'badge status-solved',
};

const PANEL_STYLE = {
  border: '1px solid var(--border)',
  borderRadius: 8,
  padding: '0.75rem',
  background: 'var(--surface)',
  minWidth: 0,
} as const;

function IpBadge({ id }: { readonly id: number }) {
  const color = id === 0 ? 'var(--accent)' : 'var(--gold)';
  return (
    <span
      className="badge nowrap"
      style={{ borderColor: color, color, background: 'var(--bg)', padding: '0.05rem 0.4rem' }}
    >
      P{id}
    </span>
  );
}

function VmPanel({ vm, showInbox, isFinal }: { readonly vm: VmSnapshot; readonly showInbox: boolean; readonly isFinal: boolean }) {
  const extraCount = vm.inboxLength - vm.inboxPreview.length;
  const entries = Object.entries(vm.registers);
  return (
    <div style={PANEL_STYLE}>
      <div className="day-header" style={{ marginBottom: '0.5rem' }}>
        <span>Program {vm.id}</span>
        <span className={isFinal && vm.status === 'recovered' ? 'badge status-solved' : STATUS_CLASS[vm.status]}>
          {vm.status}
        </span>
      </div>
      <div className="meta-row" style={{ margin: '0.25rem 0 0.5rem', fontSize: '0.8rem' }}>
        <span className="badge nowrap">IP: {vm.ip}</span>
        <span className="badge nowrap">Sends: {vm.sendCount}</span>
        {!showInbox && (
          <span className="badge nowrap">Last snd: {vm.lastSound === null ? '—' : vm.lastSound.toString()}</span>
        )}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: showInbox ? '0.6rem' : 0 }}>
        {entries.map(([name, val]) => (
          <code
            key={name}
            className="badge nowrap"
            style={{ background: 'var(--bg)', color: 'var(--text)', borderColor: 'var(--border)' }}
          >
            {name}: {val.toString()}
          </code>
        ))}
      </div>
      {showInbox && (
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.45rem', fontSize: '0.78rem' }}>
          <span className="muted">Inbox ({vm.inboxLength}): </span>
          {vm.inboxLength === 0 ? (
            <span className="muted">empty</span>
          ) : (
            <span style={{ display: 'inline-flex', flexWrap: 'wrap', gap: '0.25rem', verticalAlign: 'middle' }}>
              {vm.inboxPreview.map((val, idx) => (
                <code key={idx} className="badge nowrap" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
                  {val.toString()}
                </code>
              ))}
              {extraCount > 0 && <span className="muted">+{extraCount} more</span>}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function InstructionList({ instructions, vms }: { readonly instructions: readonly DuetInstruction[]; readonly vms: readonly VmSnapshot[] }) {
  return (
    <div style={{ ...PANEL_STYLE, maxHeight: 320, overflowY: 'auto' }}>
      <div className="eyebrow" style={{ marginBottom: '0.4rem' }}>Assembly ({instructions.length} lines)</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.82rem' }}>
        {instructions.map((instr, index) => {
          const activeVms = vms.filter((vm) => vm.ip === index && vm.status !== 'halted');
          const isActive = activeVms.length > 0;
          return (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                padding: '0.2rem 0.45rem',
                borderRadius: 5,
                background: isActive ? 'var(--bg)' : 'transparent',
                border: isActive ? '1px solid var(--accent)' : '1px solid transparent',
              }}
            >
              <code style={{ color: 'var(--text)' }}>
                <span className="muted" style={{ marginRight: '0.5rem' }}>{String(index).padStart(2, '0')}</span>
                {formatInstruction(instr)}
              </code>
              <span style={{ display: 'inline-flex', gap: '0.25rem' }}>
                {activeVms.map((vm) => <IpBadge key={vm.id} id={vm.id} />)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Displays Duet assembly instructions with live IP badges, register banks, and FIFO queue previews. */
export function DuetStageView({ instructions, frame, isFinal }: DuetStageViewProps) {
  const showInbox = frame.mode === 'dual';
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.8rem' }}>
      <InstructionList instructions={instructions} vms={frame.vms} />
      <div className="stack" style={{ gap: '0.65rem' }}>
        {frame.vms.map((vm) => (
          <VmPanel key={vm.id} vm={vm} showInbox={showInbox} isFinal={isFinal} />
        ))}
      </div>
    </div>
  );
}
