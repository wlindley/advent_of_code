import { useMemo } from 'react';
import { formatCompactBigInt } from '../../../../shared/core';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  DecompressionSolver,
  type DecompressionTraceFrame,
} from '../index';
import { MarkerStreamView } from './MarkerStreamView';

export interface DecompressionVisualizerProps {
  readonly rawInput: string;
  readonly solver: DecompressionSolver;
}

type TraceState =
  | { readonly ok: true; readonly stream: string; readonly frames: readonly DecompressionTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: DecompressionSolver): TraceState {
  try {
    const stream = solver.parse(rawInput);
    const frames = solver.trace(stream, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, stream, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive decompression trace visualizer for AoC 2016 Day 9. */
export function DecompressionVisualizer({ rawInput, solver }: DecompressionVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 180);

  if (!traceState.ok || frames.length === 0) {
    const msg = traceState.ok ? 'No trace frames produced' : traceState.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {msg}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const modeLabel = solver.mode === 'v1' ? 'V1 Flat (Part 1)' : 'V2 Recursive (Part 2)';
  const segmentBadge = frame.kind === 'marker'
    ? `Marker ${frame.token} (span ${frame.spanLength} × ${frame.repeatCount})`
    : `Literal (${frame.spanLength} chars)`;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{modeLabel}</span>
        <span className="badge">
          Event {frame.step.toLocaleString()} / {frame.totalEvents.toLocaleString()}
        </span>
        <span className="badge">{segmentBadge}</span>
        <span className="badge status-solved">
          Total: {frame.lengthSoFar.toLocaleString()} ({formatCompactBigInt(frame.lengthSoFar)})
        </span>
        {frame.totalEvents > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {frame.totalEvents.toLocaleString()} events
          </span>
        )}
      </div>

      <MarkerStreamView stream={traceState.stream} frame={frame} mode={solver.mode} />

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
