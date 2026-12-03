import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, TaxicabSolver, type TaxicabTraceFrame } from '../index';
import { StreetGridCanvas } from './StreetGridCanvas';

export interface TaxicabVisualizerProps {
  readonly rawInput: string;
  readonly solver: TaxicabSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly TaxicabTraceFrame[] }
  | { readonly ok: false; readonly message: string };

const HEADING_LABELS = ['North', 'East', 'South', 'West'] as const;

function buildTraceState(rawInput: string, solver: TaxicabSolver): TraceState {
  try {
    const instructions = solver.parse(rawInput);
    const frames = solver.trace(instructions, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive street-grid visualizer for AoC 2016 Day 1 Parts 1 and 2. */
export function TaxicabVisualizer({ rawInput, solver }: TaxicabVisualizerProps) {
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
  const boundsPoints = frames[frames.length - 1]!.pathPoints;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{solver.policyLabel}</span>
        <span className="badge">
          Pos: ({frame.position.x}, {frame.position.y})
        </span>
        <span className="badge">Facing: {HEADING_LABELS[frame.heading]!}</span>
        <span className="badge status-solved">Distance: {frame.distance.toLocaleString()}</span>
        {frame.revisitPoint !== null && (
          <span className="badge status-solved">
            Revisit: ({frame.revisitPoint.x}, {frame.revisitPoint.y})
          </span>
        )}
        {frame.totalSteps + 1 > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {(frame.totalSteps + 1).toLocaleString()} steps
          </span>
        )}
      </div>
      <StreetGridCanvas frame={frame} boundsPoints={boundsPoints} />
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
