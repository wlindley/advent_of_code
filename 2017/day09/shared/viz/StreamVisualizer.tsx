import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, StreamProcessingSolver, type StreamTraceFrame } from '../index';
import { StreamWindowView } from './StreamWindowView';

export interface StreamVisualizerProps {
  readonly rawInput: string;
  readonly solver: StreamProcessingSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly StreamTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: StreamProcessingSolver): TraceState {
  try {
    const stream = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(stream, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive stream-lexer visualizer for AoC 2017 Day 9 Parts 1 and 2. */
export function StreamVisualizer({ rawInput, solver }: StreamVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 300);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const isFinal = playback.step === frames.length - 1;
  const scoreClass = isFinal && solver.mode === 'group-score' ? 'badge status-solved' : 'badge';
  const garbageClass = isFinal && solver.mode === 'garbage-chars' ? 'badge status-solved' : 'badge';

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">Cursor: {frame.cursor.toLocaleString()} / {frame.streamLength.toLocaleString()}</span>
        <span className="badge">Depth: {frame.depth.toLocaleString()}</span>
        <span className={scoreClass}>Score: {frame.totalScore.toLocaleString()}</span>
        <span className={garbageClass}>Garbage: {frame.garbageCount.toLocaleString()}</span>
        {frame.totalSteps > frames.length && (
          <span className="muted">Sampled {frames.length} of {frame.totalSteps.toLocaleString()} states</span>
        )}
      </div>
      <StreamWindowView frame={frame} />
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
