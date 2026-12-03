import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, HexEdSolver, type HexTraceFrame } from '../index';
import { HexTrailCanvas } from './HexTrailCanvas';

export interface HexGridVisualizerProps {
  readonly rawInput: string;
  readonly solver: HexEdSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly HexTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: HexEdSolver): TraceState {
  try {
    const parsed = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive hex-grid walk visualizer for AoC 2017 Day 11 Parts 1 and 2. */
export function HexGridVisualizer({ rawInput, solver }: HexGridVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 160);

  if (!traceState.ok) {
    return <div className="stack"><p className="error-text">Unable to visualize input: {traceState.message}</p></div>;
  }

  const frame = frames[playback.step]!;
  const fullTrail = frames[frames.length - 1]!.trail;
  const isFinal = playback.step === frames.length - 1;
  const activeMetric = solver.mode === 'final-distance' ? frame.distance : frame.maxDistance;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">Moves: {frame.executedSteps} / {frame.totalMoves}</span>
        <span className="badge">Axial: ({frame.position.q}, {frame.position.r})</span>
        <span className={isFinal && solver.mode === 'final-distance' ? 'badge status-solved' : 'badge'}>
          Distance: {frame.distance}
        </span>
        <span className={isFinal && solver.mode === 'furthest-distance' ? 'badge status-solved' : 'badge'}>
          Peak Distance: {frame.maxDistance}
        </span>
        {frame.totalMoves + 1 > frames.length && (
          <span className="muted">{solver.policyLabel}: {activeMetric} · Sampled {frames.length} frames</span>
        )}
      </div>
      <HexTrailCanvas frame={frame} fullTrail={fullTrail} />
      <p className="muted">{frame.summary}</p>
      <PlaybackControls
        step={playback.step} totalSteps={frames.length} isPlaying={playback.isPlaying}
        speedMs={playback.speedMs} onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep} onSpeedChange={playback.setSpeedMs}
      />
    </div>
  );
}
