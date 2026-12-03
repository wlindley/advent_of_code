import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  TwoFactorDisplaySolver,
  type DisplayTraceFrame,
  type ScreenInstruction,
} from '../index';
import { LcdScreenView } from './LcdScreenView';

export interface TinyLcdVisualizerProps<TAnswer> {
  readonly rawInput: string;
  readonly solver: TwoFactorDisplaySolver<TAnswer>;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly DisplayTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState<TAnswer>(rawInput: string, solver: TwoFactorDisplaySolver<TAnswer>): TraceState {
  try {
    const instructions = solver.parse(rawInput);
    const frames = solver.trace(instructions, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function formatInstruction(op: ScreenInstruction | null): string {
  if (op === null) return 'Initial blank screen';
  if (op.kind === 'rect') return `rect ${op.width}x${op.height}`;
  if (op.kind === 'rotate-row') return `rotate row y=${op.row} by ${op.amount}`;
  return `rotate column x=${op.column} by ${op.amount}`;
}

function DecodedPreviewStrip({ preview }: { readonly preview: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
      <span className="eyebrow" style={{ marginRight: '0.25rem' }}>Live Code</span>
      {Array.from(preview).map((ch, slot) => {
        const isLetter = ch !== ' ' && ch !== '?';
        const color = isLetter ? 'var(--accent)' : ch === '?' ? 'var(--gold)' : 'var(--text-muted, var(--muted))';
        return (
          <code
            key={slot}
            style={{
              minWidth: '1.6rem',
              textAlign: 'center',
              padding: '0.15rem 0.35rem',
              borderRadius: '6px',
              border: `1px solid ${isLetter ? 'var(--accent)' : 'var(--border)'}`,
              background: 'var(--surface)',
              color,
              fontWeight: isLetter ? 700 : 500,
            }}
          >
            {ch === ' ' ? '·' : ch}
          </code>
        );
      })}
    </div>
  );
}

/** Shared interactive LCD display visualizer for AoC 2016 Day 8. */
export function TinyLcdVisualizer<TAnswer>({ rawInput, solver }: TinyLcdVisualizerProps<TAnswer>) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 120);

  if (!traceState.ok || frames.length === 0) {
    const msg = traceState.ok ? 'No trace frames produced' : traceState.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {msg}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const modeLabel = solver.mode === 'lit-count' ? 'Lit Pixels (Part 1)' : 'Decoded Code (Part 2)';
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{modeLabel}</span>
        <span className="badge">
          Instruction {frame.step.toLocaleString()} / {frame.totalInstructions.toLocaleString()}
        </span>
        <span className="badge">{formatInstruction(frame.instruction)}</span>
        <span className="badge status-solved">Lit: {frame.litCount.toLocaleString()}</span>
        {frame.totalInstructions + 1 > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {(frame.totalInstructions + 1).toLocaleString()} states
          </span>
        )}
      </div>

      {frame.decodedPreview !== null && <DecodedPreviewStrip preview={frame.decodedPreview} />}
      <LcdScreenView frame={frame} />

      <PlaybackControls
        step={playback.step}
        totalSteps={frames.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
    </div>
  );
}
