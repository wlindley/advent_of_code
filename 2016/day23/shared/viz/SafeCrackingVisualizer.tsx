import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_FRAMES,
  SafeCrackingSolver,
  type AssembunnyInstruction,
  type AssembunnyTraceFrame,
} from '../index';
import { SafeProgramView } from './SafeProgramView';

export interface SafeCrackingVisualizerProps {
  readonly rawInput: string;
  readonly solver: SafeCrackingSolver;
}

type TraceState =
  | {
      readonly ok: true;
      readonly program: readonly AssembunnyInstruction[];
      readonly frames: readonly AssembunnyTraceFrame[];
    }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: SafeCrackingSolver): TraceState {
  try {
    const program = solver.parse(rawInput);
    const frames = solver.trace(program, { maxSteps: DEFAULT_MAX_TRACE_FRAMES });
    return { ok: true, program, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function statusDisplay(frame: AssembunnyTraceFrame): { readonly label: string; readonly color: string } {
  if (frame.halted) return { label: 'Halted', color: 'var(--ok)' };
  if (frame.accelerated !== null) return { label: frame.accelerated, color: 'var(--gold)' };
  if (frame.instructionText.startsWith('tgl ')) return { label: 'Toggle (tgl)', color: 'var(--gold)' };
  return { label: 'Running', color: 'var(--accent)' };
}

/** Shared interactive self-modifying Assembunny visualizer for AoC 2016 Day 23. */
export function SafeCrackingVisualizer({ rawInput, solver }: SafeCrackingVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 220);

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
  const status = statusDisplay(frame);

  return (
    <div className="stack">
      <div className="metrics-grid" aria-label="Safe Cracking VM metrics">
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
          <strong style={{ color: status.color, fontSize: '1.05rem' }}>{status.label}</strong>
        </div>
      </div>

      <SafeProgramView
        program={traceState.program}
        frames={frames}
        stepIndex={playback.step}
        prevRegisters={prevRegisters}
      />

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
