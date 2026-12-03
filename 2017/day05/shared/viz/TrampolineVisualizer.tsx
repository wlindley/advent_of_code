import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, TrampolineMazeSolver, type TrampolineTraceFrame } from '../index';
import { TrampolineCanvas } from './TrampolineCanvas';

export interface TrampolineVisualizerProps {
  readonly rawInput: string;
  readonly solver: TrampolineMazeSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly TrampolineTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: TrampolineMazeSolver): TraceState {
  try {
    const offsets = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(offsets, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive trampoline maze visualizer for AoC 2017 Day 5 Parts 1 and 2. */
export function TrampolineVisualizer({ rawInput, solver }: TrampolineVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 180);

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
        <span className="badge">Tape Length: {frame.tapeLength.toLocaleString()}</span>
        <span className={frame.exited ? 'badge status-solved' : 'badge'}>
          Executed Steps: {frame.executedSteps.toLocaleString()}
        </span>
        <span className="badge">PC: {frame.pc.toLocaleString()}</span>
        <span className="badge">Max Reached: {frame.maxPcReached.toLocaleString()}</span>
        {frame.totalSteps > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {frame.totalSteps.toLocaleString()} states
          </span>
        )}
      </div>
      <TrampolineCanvas frame={frame} />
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
