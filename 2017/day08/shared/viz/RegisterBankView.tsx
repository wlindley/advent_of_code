import type { CSSProperties } from 'react';
import type { RegisterEntry, RegisterInstruction, RegisterTraceFrame } from '../index';

export interface RegisterBankViewProps {
  readonly frame: RegisterTraceFrame;
}

const PANEL_STYLE: CSSProperties = {
  border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--surface)',
  padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.65rem',
};

const PILL_STYLE: CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.65rem',
  borderRadius: '999px', border: '1px solid var(--border)', background: 'var(--bg)',
  fontSize: '0.82rem', fontWeight: 600, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
};

const TRACK_STYLE: CSSProperties = {
  display: 'grid', gridTemplateColumns: '1fr 1px 1fr', alignItems: 'center',
  height: 12, borderRadius: 999, background: 'var(--bg)', border: '1px solid var(--border)', overflow: 'hidden',
};

function barColor(reg: RegisterEntry, instr: RegisterInstruction | null, applied: boolean, currentMax: number): string {
  if (instr !== null && reg.name === instr.target) return applied ? 'var(--gold)' : 'var(--muted)';
  if (instr !== null && reg.name === instr.condReg) return 'var(--accent)';
  if (reg.value === currentMax) return 'var(--ok)';
  return 'color-mix(in srgb, var(--muted) 35%, transparent)';
}

function roleLabel(reg: RegisterEntry, instr: RegisterInstruction | null, applied: boolean, currentMax: number): string {
  const tags: string[] = [];
  if (instr !== null && reg.name === instr.target) tags.push(applied ? 'target' : 'skipped');
  if (instr !== null && reg.name === instr.condReg) tags.push('cond');
  if (reg.value === currentMax) tags.push('max');
  return tags.join(' · ');
}

function formatPillText(instr: RegisterInstruction | null, applied: boolean): string {
  if (instr === null) return 'Initial state · all registers = 0';
  return `${instr.target} ${instr.op} ${instr.amount} if ${instr.condReg} ${instr.condOp} ${instr.condValue} · ${applied ? 'APPLIED' : 'SKIPPED'}`;
}

/** Light-mode signed horizontal bar chart for register values with zero-axis centerline. */
export function RegisterBankView({ frame }: RegisterBankViewProps) {
  const maxAbs = Math.max(1, ...frame.registers.map((reg) => Math.abs(reg.value)));
  const instr = frame.lastInstruction;
  const pillColor = instr === null ? 'var(--muted)' : frame.lastApplied ? 'var(--gold)' : 'var(--muted)';

  return (
    <div style={PANEL_STYLE}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ ...PILL_STYLE, borderColor: pillColor, color: pillColor }}>
          {formatPillText(instr, frame.lastApplied)}
        </span>
        <div className="chart-legend" aria-label="Register bar color legend">
          <span className="chart-legend-item"><span className="legend-swatch" style={{ borderTopColor: 'var(--gold)' }} />Target</span>
          <span className="chart-legend-item"><span className="legend-swatch" style={{ borderTopColor: 'var(--accent)' }} />Condition</span>
          <span className="chart-legend-item"><span className="legend-swatch" style={{ borderTopColor: 'var(--ok)' }} />Max</span>
          <span className="chart-legend-item"><span className="legend-swatch" style={{ borderTopColor: 'var(--muted)' }} />Skipped</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', maxHeight: 420, overflowY: 'auto' }}>
        {frame.registers.map((reg) => {
          const pct = reg.value === 0 ? 0 : Math.max(4, Math.round((Math.abs(reg.value) / maxAbs) * 100));
          const color = barColor(reg, instr, frame.lastApplied, frame.currentMax);
          const role = roleLabel(reg, instr, frame.lastApplied, frame.currentMax);
          return (
            <div key={reg.name} style={{ display: 'grid', gridTemplateColumns: 'minmax(74px, 110px) 1fr 72px', alignItems: 'center', gap: '0.55rem' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <code>{reg.name}</code>
                {role !== '' && <span className="muted" style={{ marginLeft: '0.35rem', fontSize: '0.72rem', fontWeight: 500 }}>{role}</span>}
              </span>
              <div style={TRACK_STYLE} role="img" aria-label={`Register ${reg.name}: ${reg.value}`}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', height: '100%' }}>
                  {reg.value < 0 && <div style={{ width: `${pct}%`, height: '100%', background: color }} />}
                </div>
                <div style={{ width: 1, height: '100%', background: 'var(--border)' }} />
                <div style={{ display: 'flex', justifyContent: 'flex-start', height: '100%' }}>
                  {reg.value > 0 && <div style={{ width: `${pct}%`, height: '100%', background: color }} />}
                </div>
              </div>
              <span className="nowrap" style={{ textAlign: 'right', fontSize: '0.82rem', fontWeight: 600, color: reg.value === frame.currentMax ? 'var(--ok)' : 'var(--text)' }}>
                {reg.value.toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
