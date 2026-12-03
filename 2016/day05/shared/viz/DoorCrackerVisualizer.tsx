import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  DoorPasswordSolver,
  type DoorTraceFrame,
} from '../index';
import { PasswordSlotsView } from './PasswordSlotsView';

export interface DoorCrackerVisualizerProps {
  readonly rawInput: string;
  readonly solver: DoorPasswordSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly DoorTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: DoorPasswordSolver): TraceState {
  try {
    const doorId = solver.parse(rawInput);
    const frames = solver.trace(doorId, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive MD5 door password visualizer for AoC 2016 Day 5. */
export function DoorCrackerVisualizer({ rawInput, solver }: DoorCrackerVisualizerProps) {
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
  const isComplete = frame.filledCount === frame.slots.length;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{solver.mode}</span>
        <span className="badge">Hit {frame.step} / {frame.totalHits}</span>
        <span className={`badge ${isComplete ? 'status-solved' : ''}`}>
          Filled: {frame.filledCount} / {frame.slots.length}
        </span>
        {frame.totalHits + 1 > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {frame.totalHits + 1} events
          </span>
        )}
      </div>
      <PasswordSlotsView frame={frame} mode={solver.mode} />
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
