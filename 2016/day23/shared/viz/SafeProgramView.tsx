import type { CSSProperties } from 'react';
import {
  REGISTER_NAMES,
  formatInstruction,
  type AssembunnyInstruction,
  type AssembunnyTraceFrame,
  type RegisterName,
  type RegisterState,
} from '../index';

export interface SafeProgramViewProps {
  readonly program: readonly AssembunnyInstruction[];
  readonly frames: readonly AssembunnyTraceFrame[];
  readonly stepIndex: number;
  readonly prevRegisters: RegisterState;
}

interface ObservedLine {
  readonly index: number;
  readonly currentText: string;
  readonly toggled: boolean;
}

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const PANEL_STYLE: CSSProperties = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '0.85rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
};
const BOX_STYLE: CSSProperties = {
  background: 'var(--bg)',
  border: '1px solid var(--border)',
  borderRadius: '6px',
  padding: '0.5rem 0.7rem',
};
const GRID_STYLE: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '0.55rem' };

function deriveObservedLines(
  program: readonly AssembunnyInstruction[],
  frames: readonly AssembunnyTraceFrame[],
  stepIndex: number,
): readonly ObservedLine[] {
  const initial = program.map((inst) => formatInstruction(inst));
  const current = initial.slice();
  for (let i = 0; i <= stepIndex && i < frames.length; i += 1) {
    const f = frames[i]!;
    if (f.ip >= 0 && f.ip < current.length) current[f.ip] = f.instructionText;
  }
  return initial.map((initText, index) => ({ index, currentText: current[index]!, toggled: current[index] !== initText }));
}

function Pill({ label, color }: { readonly label: string; readonly color: string }) {
  return <span className="badge" style={{ borderColor: color, color }}>{label}</span>;
}

function RegisterTile({ name, value, changed, halted }: { readonly name: RegisterName; readonly value: number; readonly changed: boolean; readonly halted: boolean }) {
  const isSafe = name === 'a';
  const accent = isSafe ? (halted ? 'var(--ok)' : 'var(--gold)') : changed ? 'var(--accent)' : 'var(--border)';
  const valColor = isSafe ? accent : changed ? 'var(--accent)' : 'var(--text)';
  const bg = `color-mix(in srgb, ${accent} ${isSafe || changed ? '10%' : '0%'}, var(--surface))`;

  return (
    <div style={{ ...BOX_STYLE, borderColor: accent, background: bg, display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
      <span className="eyebrow">Key {name.toUpperCase()}{isSafe ? ' (safe)' : ''}</span>
      <strong style={{ color: valColor, fontSize: '1.15rem', fontFamily: MONO, fontVariantNumeric: 'tabular-nums' }}>{value.toLocaleString()}</strong>
    </div>
  );
}

function InstructionRow({ line, isActive, accelerated }: { readonly line: ObservedLine; readonly isActive: boolean; readonly accelerated: string | null }) {
  const isTgl = line.currentText.startsWith('tgl ');
  const hl = isActive ? (isTgl || accelerated !== null ? 'var(--gold)' : 'var(--accent)') : 'transparent';
  const style: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '0.5rem',
    padding: '0.28rem 0.55rem',
    borderRadius: '5px',
    border: `1px solid ${hl}`,
    background: isActive ? `color-mix(in srgb, ${hl} 12%, var(--surface))` : 'transparent',
    fontFamily: MONO,
    fontSize: '0.84rem',
  };

  return (
    <div style={style} aria-current={isActive ? 'step' : undefined}>
      <span style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <span style={{ color: 'var(--muted)', minWidth: '1.8rem' }}>{String(line.index).padStart(2, '0')}</span>
        <span style={{ color: isActive ? hl : 'var(--text)', fontWeight: isActive ? 700 : 500 }}>{line.currentText}</span>
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
        {line.toggled && <Pill label="TOGGLED" color="var(--gold)" />}
        {isActive && isTgl && <Pill label="TGL" color="var(--gold)" />}
        {isActive && accelerated !== null && <Pill label={accelerated} color="var(--gold)" />}
        {isActive && <Pill label="IP" color="var(--accent)" />}
      </span>
    </div>
  );
}

function NarrationBanner({ frame }: { readonly frame: AssembunnyTraceFrame }) {
  return (
    <div style={BOX_STYLE} aria-label="Executed instruction narration">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <span className="eyebrow">{frame.step === 0 ? 'Initial State' : `Step ${frame.step} Executed`}</span>
        <span style={{ display: 'inline-flex', gap: '0.35rem' }}>
          {frame.instructionText.startsWith('tgl ') && <Pill label="Self-Modifying tgl" color="var(--gold)" />}
          {frame.accelerated !== null && <Pill label={`Peephole: ${frame.accelerated}`} color="var(--gold)" />}
        </span>
      </div>
      <p style={{ margin: '0.25rem 0 0', color: 'var(--text)', fontSize: '0.9rem' }}>
        <code>[{String(frame.ip).padStart(2, '0')}] {frame.instructionText}</code>
        {frame.halted ? ' — Halted' : ''}
      </p>
    </div>
  );
}

/** Renders the 4 keypad registers, active instruction banner, and self-modifying listing. */
export function SafeProgramView({ program, frames, stepIndex, prevRegisters }: SafeProgramViewProps) {
  const frame = frames[stepIndex]!;
  const lines = deriveObservedLines(program, frames, stepIndex);

  return (
    <div style={PANEL_STYLE}>
      <div style={GRID_STYLE} aria-label="Keypad register bank">
        {REGISTER_NAMES.map((reg) => (
          <RegisterTile key={reg} name={reg} value={frame.registers[reg]} changed={frame.step > 0 && frame.registers[reg] !== prevRegisters[reg]} halted={frame.halted} />
        ))}
      </div>
      <NarrationBanner frame={frame} />
      <div style={{ ...BOX_STYLE, maxHeight: '260px', overflowY: 'auto' }} aria-label="Self-modifying Assembunny listing">
        {lines.map((line) => (
          <InstructionRow key={line.index} line={line} isActive={line.index === frame.ip} accelerated={frame.accelerated} />
        ))}
      </div>
    </div>
  );
}
