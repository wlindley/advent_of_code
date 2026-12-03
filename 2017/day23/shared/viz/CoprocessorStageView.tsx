import {
  REGISTER_NAMES,
  type CompositeLoopPattern,
  type CoprocessorProgram,
  type CoprocessorTraceFrame,
  type RegisterName,
} from '../index';

export interface CoprocessorStageViewProps {
  readonly program: CoprocessorProgram;
  readonly frame: CoprocessorTraceFrame;
  readonly isFinal: boolean;
}

const PANEL_STYLE = {
  border: '1px solid var(--border)',
  borderRadius: 8,
  padding: '0.75rem',
  background: 'var(--surface)',
  minWidth: 0,
} as const;

function registerAccent(name: RegisterName, loop: CompositeLoopPattern | null): string {
  if (name === 'h') return 'var(--ok)';
  if (loop !== null && name === loop.targetReg) return 'var(--accent)';
  if (loop !== null && name === loop.flagReg) return 'var(--gold)';
  return 'var(--border)';
}

function RegisterStrip({
  registers,
  loop,
}: {
  readonly registers: CoprocessorTraceFrame['registers'];
  readonly loop: CompositeLoopPattern | null;
}) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(84px, 1fr))', gap: '0.4rem' }}>
      {REGISTER_NAMES.map((name) => (
        <div
          key={name}
          style={{
            border: `1px solid ${registerAccent(name, loop)}`,
            borderRadius: 6,
            padding: '0.35rem 0.5rem',
            background: 'var(--surface)',
          }}
        >
          <div className="eyebrow" style={{ fontSize: '0.68rem' }}>reg {name}</div>
          <code style={{ color: 'var(--text)', fontWeight: 600, fontSize: '0.88rem' }}>
            {registers[name].toString()}
          </code>
        </div>
      ))}
    </div>
  );
}

function AssemblyPanel({ program, frame }: { readonly program: CoprocessorProgram; readonly frame: CoprocessorTraceFrame }) {
  const loop = program.compositeLoop;
  return (
    <div style={{ ...PANEL_STYLE, maxHeight: 330, overflowY: 'auto' }}>
      <div className="day-header" style={{ marginBottom: '0.45rem' }}>
        <span className="eyebrow">Assembly ({program.formattedLines.length} lines)</span>
        {loop !== null && (
          <span className="badge nowrap" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
            O(sqrt(b)) Composite Loop [{loop.startIp}..{loop.exitIp - 1}]
          </span>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.18rem', fontSize: '0.8rem' }}>
        {program.formattedLines.map((line, index) => {
          const isIp = !frame.halted && frame.ip === index;
          const isLoopBody = loop !== null && index >= loop.startIp && index < loop.exitIp;
          return (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.18rem 0.45rem',
                borderRadius: 5,
                background: isIp ? 'var(--bg)' : 'transparent',
                border: isIp
                  ? '1px solid var(--accent)'
                  : isLoopBody
                    ? '1px dashed var(--border)'
                    : '1px solid transparent',
              }}
            >
              <code style={{ color: 'var(--text)' }}>
                <span className="muted" style={{ marginRight: '0.5rem' }}>{String(index).padStart(2, '0')}</span>
                {line}
              </code>
              {isIp && <span className="badge nowrap" style={{ color: 'var(--accent)', borderColor: 'var(--accent)' }}>IP</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function InspectorPanel({
  program,
  frame,
  isFinal,
}: {
  readonly program: CoprocessorProgram;
  readonly frame: CoprocessorTraceFrame;
  readonly isFinal: boolean;
}) {
  if (frame.mode === 'release') {
    return (
      <div style={PANEL_STYLE}>
        <div className="day-header" style={{ marginBottom: '0.45rem' }}>
          <span className="eyebrow">Prime / Composite Checks</span>
          <span className={isFinal ? 'badge status-solved' : 'badge'}>h = {frame.registers.h.toString()}</span>
        </div>
        {frame.recentChecks.length === 0 ? (
          <p className="muted" style={{ fontSize: '0.82rem' }}>No accelerated loop checks executed yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', color: 'var(--text)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                <th style={{ padding: '0.25rem 0.4rem' }}>Candidate</th>
                <th style={{ padding: '0.25rem 0.4rem' }}>Class</th>
                <th style={{ padding: '0.25rem 0.4rem' }}>Factor</th>
              </tr>
            </thead>
            <tbody>
              {frame.recentChecks.map((rec, idx) => (
                <tr key={`${rec.candidate}-${idx}`} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.22rem 0.4rem' }}><code>{rec.candidate.toString()}</code></td>
                  <td style={{ padding: '0.22rem 0.4rem', color: rec.smallestFactor === null ? 'var(--ok)' : 'var(--gold)' }}>
                    {rec.smallestFactor === null ? 'prime' : 'composite'}
                  </td>
                  <td style={{ padding: '0.22rem 0.4rem' }}>
                    <code>{rec.smallestFactor === null ? '—' : rec.smallestFactor.toString()}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  }
  const execLine = frame.executedIp === null ? '—' : `${frame.executedIp}: ${program.formattedLines[frame.executedIp] ?? ''}`;
  return (
    <div style={PANEL_STYLE}>
      <div className="day-header" style={{ marginBottom: '0.45rem' }}>
        <span className="eyebrow">Debug Mul Inspector</span>
        <span className={isFinal ? 'badge status-solved' : 'badge'}>mul = {frame.mulCount.toString()}</span>
      </div>
      <div className="stack" style={{ gap: '0.45rem', fontSize: '0.82rem', color: 'var(--text)' }}>
        <div><span className="muted">Last Executed: </span><code>{execLine}</code></div>
        <div><span className="muted">Next IP: </span><code>{frame.halted ? 'halted' : frame.ip}</code></div>
        <div><span className="muted">Event: </span><code>{frame.eventLabel}</code></div>
        <div><span className="muted">Target b / Limit c: </span><code>{frame.registers.b.toString()} / {frame.registers.c.toString()}</code></div>
      </div>
    </div>
  );
}

/** Displays Coprocessor registers, annotated assembly listing, and mode-specific inspector. */
export function CoprocessorStageView({ program, frame, isFinal }: CoprocessorStageViewProps) {
  return (
    <div className="stack" style={{ gap: '0.75rem' }}>
      <RegisterStrip registers={frame.registers} loop={program.compositeLoop} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.8rem' }}>
        <AssemblyPanel program={program} frame={frame} />
        <InspectorPanel program={program} frame={frame} isFinal={isFinal} />
      </div>
    </div>
  );
}
