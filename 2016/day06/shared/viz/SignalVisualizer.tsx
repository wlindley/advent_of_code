import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  RepetitionCodeSolver,
  type SignalTraceFrame,
} from '../index';
import { ColumnHistogramView } from './ColumnHistogramView';

export interface SignalVisualizerProps {
  readonly rawInput: string;
  readonly solver: RepetitionCodeSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly SignalTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: RepetitionCodeSolver): TraceState {
  try {
    const lines = solver.parse(rawInput);
    const frames = solver.trace(lines, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive repetition-code column frequency visualizer for AoC 2016 Day 6. */
export function SignalVisualizer({ rawInput, solver }: SignalVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 260);

  if (!traceState.ok || frames.length === 0) {
    const msg = traceState.ok ? 'No trace frames produced' : traceState.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {msg}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const modeLabel = solver.mode === 'most-common' ? 'Most Common' : 'Least Common';
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{modeLabel}</span>
        <span className="badge">Column {frame.step} / {frame.totalColumns}</span>
        <span className="badge status-solved">Decoded: {frame.decodedSoFar}</span>
        <span className="badge">Samples: {frame.totalSamples.toLocaleString()}</span>
        {frame.totalColumns > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {frame.totalColumns.toLocaleString()} columns
          </span>
        )}
      </div>
      <ColumnHistogramView frame={frame} mode={solver.mode} />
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
