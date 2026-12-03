import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, RecursiveCircusSolver, type TowerTraceFrame } from '../index';
import { TowerDiscView } from './TowerDiscView';

export interface TowerVisualizerProps {
  readonly rawInput: string;
  readonly solver: RecursiveCircusSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly TowerTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: RecursiveCircusSolver): TraceState {
  try {
    const specs = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(specs, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive tower-balance visualizer for AoC 2017 Day 7 Parts 1 and 2. */
export function TowerVisualizer({ rawInput, solver }: TowerVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 450);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const isFinal = playback.step === frames.length - 1;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">Focus: {frame.focusName}</span>
        <span className="badge">Depth: {frame.depth.toLocaleString()}</span>
        <span className="badge">Subtree Weight: {frame.focusSubtreeWeight.toLocaleString()}</span>
        <span className={isFinal ? 'badge status-solved' : 'badge'}>Result: {frame.answerPreview}</span>
        {frame.totalSteps > frames.length && (
          <span className="muted">Sampled {frames.length} of {frame.totalSteps.toLocaleString()} steps</span>
        )}
      </div>
      <TowerDiscView frame={frame} />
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
