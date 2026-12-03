import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  ConstellationSolver,
  DEFAULT_MAX_TRACE_STEPS,
  type ConstellationTraceFrame,
} from '../index';
import { ConstellationCanvas } from './ConstellationCanvas';

export interface ConstellationVisualizerProps {
  readonly rawInput: string;
  readonly solver: ConstellationSolver;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly ConstellationTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: ConstellationSolver): TraceResult {
  try {
    const points = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(points, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Interactive dual-plane 4D constellation clustering visualizer for AoC 2018 Day 25. */
export function ConstellationVisualizer({ rawInput, solver }: ConstellationVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 180);

  if (!trace.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {trace.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const isFinal = frame.step === frame.totalSteps - 1;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">Points {frame.points.length}</span>
        <span className="badge">Constellations {frame.constellationCount}</span>
        <span className="badge">Links {frame.edges.length}</span>
        <span className={isFinal ? 'badge status-solved' : 'badge'}>{frame.summary}</span>
      </div>
      <ConstellationCanvas frame={frame} />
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
