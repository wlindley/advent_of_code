import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  TubesSolver,
  type TubeDiagram,
  type TubeTraceFrame,
} from '../index';
import { TubeMapCanvas } from './TubeMapCanvas';

export interface TubeVisualizerProps<TAnswer extends string | number> {
  readonly rawInput: string;
  readonly solver: TubesSolver<TAnswer>;
}

type TraceState =
  | { readonly ok: true; readonly diagram: TubeDiagram; readonly frames: readonly TubeTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState<TAnswer extends string | number>(
  rawInput: string,
  solver: TubesSolver<TAnswer>,
): TraceState {
  try {
    const diagram = solver.parse(rawInput);
    const frames = solver.trace(diagram, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, diagram, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive packet-routing visualizer for AoC 2017 Day 19 Parts 1 and 2. */
export function TubeVisualizer<TAnswer extends string | number>({
  rawInput,
  solver,
}: TubeVisualizerProps<TAnswer>) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 140);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const isFinal = playback.step === frames.length - 1;
  const kpiLabel =
    frame.mode === 'letters'
      ? `Path: ${frame.lettersSoFar || '—'}`
      : `Steps: ${frame.stepsSoFar.toLocaleString('en-US')}`;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge nowrap">
          Grid: {traceState.diagram.rows}×{traceState.diagram.cols}
        </span>
        <span className="badge nowrap">
          Step: {frame.stepsSoFar.toLocaleString('en-US')} /{' '}
          {frame.totalSteps.toLocaleString('en-US')}
        </span>
        <span className={isFinal ? 'badge status-solved' : 'badge'}>{kpiLabel}</span>
      </div>
      <TubeMapCanvas frame={frame} />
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
