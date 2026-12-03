import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  BathroomSecuritySolver,
  DEFAULT_MAX_TRACE_STEPS,
  type KeypadTraceFrame,
} from '../index';
import { KeypadView } from './KeypadView';

export interface KeypadVisualizerProps {
  readonly rawInput: string;
  readonly solver: BathroomSecuritySolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly KeypadTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: BathroomSecuritySolver): TraceState {
  try {
    const lines = solver.parse(rawInput);
    const frames = solver.trace(lines, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive keypad visualizer for AoC 2016 Day 2 Parts 1 and 2. */
export function KeypadVisualizer({ rawInput, solver }: KeypadVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 160);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{frame.mode}</span>
        <span className="badge">Key: {frame.currentKey}</span>
        {frame.lastMove !== null && (
          <span className="badge">
            Move: {frame.lastMove}{frame.wasBlocked ? ' (blocked)' : ''}
          </span>
        )}
        {frame.justPressed && (
          <span className="badge status-solved">Pressed {frame.currentKey}</span>
        )}
        <span className="badge status-solved">
          Code: {frame.codeSoFar.length > 0 ? frame.codeSoFar : '—'}
        </span>
        {frame.totalSteps + 1 > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {(frame.totalSteps + 1).toLocaleString()} steps
          </span>
        )}
      </div>
      <KeypadView frame={frame} />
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
