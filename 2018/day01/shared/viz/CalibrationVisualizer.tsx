import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  ChronalCalibrationSolver,
  DEFAULT_MAX_TRACE_STEPS,
  type CalibrationTraceFrame,
  type FrequencyDrift,
} from '../index';
import { FrequencyChartSvg } from './FrequencyChartSvg';

export interface CalibrationVisualizerProps {
  readonly rawInput: string;
  readonly solver: ChronalCalibrationSolver;
}

type TraceState =
  | {
      readonly ok: true;
      readonly drift: FrequencyDrift;
      readonly frames: readonly CalibrationTraceFrame[];
    }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: ChronalCalibrationSolver): TraceState {
  try {
    const drift = solver.parse(rawInput);
    const frames = solver.trace(drift, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, drift, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function formatDeltaBadge(frame: CalibrationTraceFrame): string {
  if (frame.deltaIndex < 0) return 'Delta: Init';
  const sign = frame.delta > 0 ? `+${frame.delta}` : String(frame.delta);
  return `Delta #${frame.deltaIndex + 1}: ${sign}`;
}

function TelemetryBadges({
  frame,
  drift,
  sampledCount,
  policyLabel,
}: {
  readonly frame: CalibrationTraceFrame;
  readonly drift: FrequencyDrift;
  readonly sampledCount: number;
  readonly policyLabel: string;
}) {
  const lockLabel = frame.repeated ? 'Status: Locked (Repeat)' : 'Status: Scanning';
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">
        Step {frame.stepIndex.toLocaleString()} / {frame.totalSteps.toLocaleString()}
      </span>
      <span className="badge">Cycle {frame.cycle.toLocaleString()}</span>
      <span className="badge">{formatDeltaBadge(frame)}</span>
      <span className="badge">Freq: {frame.frequency.toLocaleString()}</span>
      <span className={frame.repeated ? 'badge status-solved' : 'badge'}>{lockLabel}</span>
      {frame.totalSteps + 1 > sampledCount && (
        <span className="muted">
          Sampled {sampledCount} of {(frame.totalSteps + 1).toLocaleString()} steps (cycle len {drift.length})
        </span>
      )}
    </div>
  );
}

/** Shared interactive frequency calibration visualizer for AoC 2018 Day 1 Parts 1 and 2. */
export function CalibrationVisualizer({ rawInput, solver }: CalibrationVisualizerProps) {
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
  return (
    <div className="stack">
      <TelemetryBadges
        frame={frame}
        drift={traceState.drift}
        sampledCount={frames.length}
        policyLabel={solver.policyLabel}
      />
      <FrequencyChartSvg frame={frame} policyLabel={solver.policyLabel} />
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
