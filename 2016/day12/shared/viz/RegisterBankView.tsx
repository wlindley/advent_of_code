import type { CSSProperties } from 'react';
import {
  REGISTER_NAMES,
  formatInstruction,
  type AssembunnyInstruction,
  type AssembunnyTraceFrame,
  type RegisterName,
  type RegisterState,
} from '../../../shared/assembunny';

export interface RegisterBankViewProps {
  readonly program: readonly AssembunnyInstruction[];
  readonly frame: AssembunnyTraceFrame;
  readonly prevRegisters: RegisterState;
}

const PANEL_STYLE: CSSProperties = {
  background: 'var(--surface-2, var(--bg))',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '0.85rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
};

const BOX_STYLE: CSSProperties = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: '6px',
  padding: '0.5rem 0.7rem',
};

function RegisterTile({
  name,
  value,
  changed,
  isResult,
}: {
  readonly name: RegisterName;
  readonly value: number;
  readonly changed: boolean;
  readonly isResult: boolean;
}) {
  const borderColor = isResult ? 'var(--ok)' : changed ? 'var(--accent)' : 'var(--border)';
  const tint = isResult
    ? 'color-mix(in srgb, var(--ok) 10%, var(--surface))'
    : changed
      ? 'color-mix(in srgb, var(--accent) 10%, var(--surface))'
      : 'var(--surface)';

  return (
    <div
      style={{
        ...BOX_STYLE,
        borderColor,
        background: tint,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.15rem',
      }}
    >
      <span className="eyebrow">
        Reg {name.toUpperCase()}
        {name === 'a' ? ' (out)' : ''}
      </span>
      <strong
        style={{
          color: isResult ? 'var(--ok)' : changed ? 'var(--accent)' : 'var(--text)',
          fontSize: '1.15rem',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {value.toLocaleString()}
      </strong>
    </div>
  );
}

function InstructionRow({
  index,
  inst,
  isActive,
  accelerated,
}: {
  readonly index: number;
  readonly inst: AssembunnyInstruction;
  readonly isActive: boolean;
  readonly accelerated: string | null;
}) {
  const rowStyle: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '0.5rem',
    padding: '0.28rem 0.55rem',
    borderRadius: '5px',
    border: `1px solid ${isActive ? 'var(--accent)' : 'transparent'}`,
    background: isActive ? 'color-mix(in srgb, var(--accent) 12%, var(--surface))' : 'transparent',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: '0.84rem',
  };

  return (
    <div style={rowStyle} aria-current={isActive ? 'step' : undefined}>
      <span style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <span style={{ color: 'var(--text-muted, var(--muted))', minWidth: '1.8rem' }}>
          {String(index).padStart(2, '0')}
        </span>
        <span style={{ color: isActive ? 'var(--accent)' : 'var(--text)', fontWeight: isActive ? 700 : 500 }}>
          {formatInstruction(inst)}
        </span>
      </span>
      {isActive && (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          {accelerated !== null && (
            <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
              {accelerated}
            </span>
          )}
          <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
            IP
          </span>
        </span>
      )}
    </div>
  );
}

/** Renders the 4-register bank, active instruction narration, and program listing. */
export function RegisterBankView({ program, frame, prevRegisters }: RegisterBankViewProps) {
  return (
    <div style={PANEL_STYLE}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
          gap: '0.55rem',
        }}
        aria-label="CPU register bank"
      >
        {REGISTER_NAMES.map((reg) => (
          <RegisterTile
            key={reg}
            name={reg}
            value={frame.registers[reg]}
            changed={frame.step > 0 && frame.registers[reg] !== prevRegisters[reg]}
            isResult={frame.halted && reg === 'a'}
          />
        ))}
      </div>

      <div style={BOX_STYLE} aria-label="Executed instruction narration">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
          <span className="eyebrow">
            {frame.step === 0 ? 'Initial State' : `Step ${frame.step} Executed`}
          </span>
          {frame.accelerated !== null && (
            <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
              Peephole: {frame.accelerated}
            </span>
          )}
        </div>
        <p style={{ margin: '0.25rem 0 0', color: 'var(--text)', fontSize: '0.9rem' }}>
          <code>[{String(frame.ip).padStart(2, '0')}] {frame.instructionText}</code>
          {frame.halted ? ' — Halted' : ''}
        </p>
      </div>

      <div style={{ ...BOX_STYLE, maxHeight: '260px', overflowY: 'auto' }} aria-label="Assembunny program listing">
        {program.map((inst, index) => (
          <InstructionRow
            key={index}
            index={index}
            inst={inst}
            isActive={index === frame.ip}
            accelerated={frame.accelerated}
          />
        ))}
      </div>
    </div>
  );
}
