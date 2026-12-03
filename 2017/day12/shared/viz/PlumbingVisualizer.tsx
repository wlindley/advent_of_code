import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, DigitalPlumberSolver, type PlumbingTraceFrame } from '../index';
import { PipeGroupsView } from './PipeGroupsView';

export interface PlumbingVisualizerProps {
  readonly rawInput: string;
  readonly solver: DigitalPlumberSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly PlumbingTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: DigitalPlumberSolver): TraceState {
  try {
    const parsed = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive connected-group visualizer for AoC 2017 Day 12 Parts 1 and 2. */
export function PlumbingVisualizer({ rawInput, solver }: PlumbingVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 160);

  if (!traceState.ok) {
    return <div className="stack"><p className="error-text">Unable to visualize input: {traceState.message}</p></div>;
  }

  const frame = frames[playback.step]!;
  const isFinal = playback.step === frames.length - 1;
  const activeMetric = solver.mode === 'group-zero-size' ? frame.groupZeroSize : frame.groupCount;
  const activeLink = frame.lastMerge === null ? 'None' : `${frame.lastMerge.fromId} <-> ${frame.lastMerge.toId}`;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">Merges: {frame.mergedCount} / {frame.totalMerges}</span>
        <span className={isFinal && solver.mode === 'group-zero-size' ? 'badge status-solved' : 'badge'}>
          Group 0 Size: {frame.groupZeroSize}
        </span>
        <span className={isFinal && solver.mode === 'total-groups' ? 'badge status-solved' : 'badge'}>
          Total Groups: {frame.groupCount}
        </span>
        <span className="badge">Active Link: {activeLink}</span>
        {frame.totalMerges + 1 > frames.length && (
          <span className="muted">{solver.policyLabel}: {activeMetric} · Sampled {frames.length} frames</span>
        )}
      </div>
      <PipeGroupsView frame={frame} />
      <p className="muted">{frame.summary}</p>
      <PlaybackControls
        step={playback.step} totalSteps={frames.length} isPlaying={playback.isPlaying}
        speedMs={playback.speedMs} onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep} onSpeedChange={playback.setSpeedMs}
      />
    </div>
  );
}
