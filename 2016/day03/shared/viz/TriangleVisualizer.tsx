import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  TrianglesSolver,
  type TriangleTraceFrame,
} from '../index';
import { TriangleGeometryView } from './TriangleGeometryView';

export interface TriangleVisualizerProps {
  readonly rawInput: string;
  readonly solver: TrianglesSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly TriangleTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: TrianglesSolver): TraceState {
  try {
    const rows = solver.parse(rawInput);
    const frames = solver.trace(rows, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive triangle-inequality visualizer for AoC 2016 Day 3. */
export function TriangleVisualizer({ rawInput, solver }: TriangleVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 180);

  if (!traceState.ok || frames.length === 0) {
    const msg = traceState.ok ? 'No triangle candidates found' : traceState.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {msg}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const { current } = frame;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{frame.mode}</span>
        <span className="badge">Candidate #{current.index + 1}</span>
        <span className="badge">Sides: ({current.sides.join(', ')})</span>
        <span className={`badge ${current.isValid ? 'status-solved' : 'status-blocked'}`}>
          {current.isValid ? `Valid (+${current.margin})` : `Invalid (${current.margin})`}
        </span>
        <span className="badge status-solved">Valid So Far: {frame.validSoFar}</span>
        {frame.totalCandidates > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {frame.totalCandidates.toLocaleString()} candidates
          </span>
        )}
      </div>
      <TriangleGeometryView frame={frame} />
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
