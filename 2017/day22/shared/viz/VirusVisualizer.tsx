import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  SporificaSolver,
  type VirusGridInput,
  type VirusTraceFrame,
} from '../index';
import { ClusterCanvas } from './ClusterCanvas';

export interface VirusVisualizerProps {
  readonly rawInput: string;
  readonly solver: SporificaSolver;
}

type TraceState =
  | { readonly ok: true; readonly grid: VirusGridInput; readonly frames: readonly VirusTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: SporificaSolver): TraceState {
  try {
    const grid = solver.parse(rawInput);
    const frames = solver.trace(grid, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, grid, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive Sporifica Virus playback visualizer for AoC 2017 Day 22. */
export function VirusVisualizer({ rawInput, solver }: VirusVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 200);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const isFinal = playback.step === frames.length - 1;
  const modeLabel = frame.mode === 'classic' ? 'Classic (2-state)' : 'Evolved (4-state)';

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge nowrap">{modeLabel}</span>
        <span className="badge nowrap">
          Seed: {traceState.grid.rows}×{traceState.grid.cols}
        </span>
        <span className="badge nowrap">
          Carrier: ({frame.carrierDr}, {frame.carrierDc})
        </span>
        <span className={isFinal ? 'badge status-solved' : 'badge'}>
          Infections: {frame.infectionsSoFar.toLocaleString()}
        </span>
      </div>
      <ClusterCanvas frame={frame} />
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
