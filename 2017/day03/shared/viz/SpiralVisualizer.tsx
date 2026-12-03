import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, SpiralMemorySolver, type SpiralTraceFrame } from '../index';
import { SpiralCanvas } from './SpiralCanvas';

export interface SpiralVisualizerProps {
  readonly rawInput: string;
  readonly solver: SpiralMemorySolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly SpiralTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: SpiralMemorySolver): TraceState {
  try {
    const target = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(target, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive spiral memory visualizer for AoC 2017 Day 3 Parts 1 and 2. */
export function SpiralVisualizer({ rawInput, solver }: SpiralVisualizerProps) {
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
        <span className="badge">Target: {frame.target.toLocaleString()}</span>
        <span className="badge">Ring: {frame.ring.toLocaleString()}</span>
        <span className="badge">
          Position: ({frame.activeCell.x}, {frame.activeCell.y})
        </span>
        <span className="badge status-solved">Result: {frame.resultValue.toLocaleString()}</span>
        {frame.totalSteps > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {frame.totalSteps.toLocaleString()} steps
          </span>
        )}
      </div>
      <SpiralCanvas frame={frame} />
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
