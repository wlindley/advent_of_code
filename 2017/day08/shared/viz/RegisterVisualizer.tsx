import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, RegisterMachineSolver, type RegisterTraceFrame } from '../index';
import { RegisterBankView } from './RegisterBankView';

export interface RegisterVisualizerProps {
  readonly rawInput: string;
  readonly solver: RegisterMachineSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly RegisterTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: RegisterMachineSolver): TraceState {
  try {
    const program = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(program, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive register-bank visualizer for AoC 2017 Day 8 Parts 1 and 2. */
export function RegisterVisualizer({ rawInput, solver }: RegisterVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 360);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const isFinal = playback.step === frames.length - 1;
  const maxClass = isFinal && solver.mode === 'final-max' ? 'badge status-solved' : 'badge';
  const peakClass = isFinal && solver.mode === 'all-time-max' ? 'badge status-solved' : 'badge';

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">Executed: {frame.executedCount.toLocaleString()} / {(frame.totalSteps - 1).toLocaleString()}</span>
        <span className="badge">Applied: {frame.appliedCount.toLocaleString()}</span>
        <span className={maxClass}>Current Max: {frame.currentMax.toLocaleString()}</span>
        <span className={peakClass}>All-Time Peak: {frame.allTimeMax.toLocaleString()}</span>
        {frame.totalSteps > frames.length && (
          <span className="muted">Sampled {frames.length} of {frame.totalSteps.toLocaleString()} states</span>
        )}
      </div>
      <RegisterBankView frame={frame} />
      <p className="muted">{frame.summary}</p>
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
