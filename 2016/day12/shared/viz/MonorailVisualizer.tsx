import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_FRAMES,
  MonorailSolver,
  type AssembunnyInstruction,
  type AssembunnyTraceFrame,
} from '../index';
import { RegisterBankView } from './RegisterBankView';

export interface MonorailVisualizerProps {
  readonly rawInput: string;
  readonly solver: MonorailSolver;
}

type TraceState =
  | {
      readonly ok: true;
      readonly program: readonly AssembunnyInstruction[];
      readonly frames: readonly AssembunnyTraceFrame[];
    }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: MonorailSolver): TraceState {
  try {
    const program = solver.parse(rawInput);
    const frames = solver.trace(program, { maxSteps: DEFAULT_MAX_TRACE_FRAMES });
    return { ok: true, program, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive Assembunny monorail VM visualizer for AoC 2016 Day 12. */
export function MonorailVisualizer({ rawInput, solver }: MonorailVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 200);

  if (!traceState.ok || frames.length === 0) {
    const msg = traceState.ok ? 'No trace frames produced' : traceState.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {msg}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const prevRegisters = playback.step > 0 ? frames[playback.step - 1]!.registers : frame.registers;

  return (
    <div className="stack">
      <div className="metrics-grid" aria-label="Monorail VM metrics">
        <div className="metric-tile">
          <span className="eyebrow">VM Step</span>
          <strong style={{ color: 'var(--accent)', fontSize: '1.05rem' }}>{frame.step}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Executed Cycles</span>
          <strong style={{ color: 'var(--text)', fontSize: '1.05rem' }}>
            {frame.executedCycles.toLocaleString()}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Instruction Ptr</span>
          <strong style={{ color: 'var(--text)', fontSize: '1.05rem' }}>{frame.ip}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">VM Status</span>
          <strong
            style={{
              color: frame.halted ? 'var(--ok)' : frame.accelerated ? 'var(--gold)' : 'var(--accent)',
              fontSize: '1.05rem',
            }}
          >
            {frame.halted ? 'Halted' : frame.accelerated ?? 'Running'}
          </strong>
        </div>
      </div>

      <RegisterBankView program={traceState.program} frame={frame} prevRegisters={prevRegisters} />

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
