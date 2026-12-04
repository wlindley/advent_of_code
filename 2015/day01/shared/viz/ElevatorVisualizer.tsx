import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, ElevatorSolver, type ElevatorFrame } from '../index';
import { ElevatorChartCanvas } from './ElevatorChartCanvas';

export interface ElevatorVisualizerProps {
  readonly rawInput: string;
  readonly solver: ElevatorSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly ElevatorFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: ElevatorSolver): TraceState {
  try {
    const parsed = solver.parse(rawInput);
    const frames = solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function formatInstructionLabel(instruction: '(' | ')' | null): string {
  if (instruction === null) return 'Start';
  return instruction === '(' ? '"(" (+1)' : '")" (-1)';
}

/** Shared interactive elevator elevation-profile visualizer for AoC 2015 Day 1. */
export function ElevatorVisualizer({ rawInput, solver }: ElevatorVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 90);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const finalFrame = frames[frames.length - 1]!;
  const basementLabel = frame.firstBasementPosition === null
    ? 'Not reached'
    : `Pos ${frame.firstBasementPosition.toLocaleString()}`;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{solver.policyLabel}</span>
        <span className="badge">Step: {formatInstructionLabel(frame.instruction)}</span>
        {frame.totalSteps + 1 > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {(frame.totalSteps + 1).toLocaleString()} states
          </span>
        )}
      </div>

      <div className="metrics-grid">
        <div className="metric-tile">
          <span className="eyebrow">Position</span>
          <strong>
            {frame.position.toLocaleString()} / {frame.totalSteps.toLocaleString()}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Floor</span>
          <strong style={{ color: frame.floor < 0 ? 'var(--gold)' : 'var(--ok)' }}>
            {frame.floor.toLocaleString()}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Min / Max Floor</span>
          <strong>
            {frame.minFloor.toLocaleString()} / {frame.maxFloor.toLocaleString()}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">First Basement</span>
          <strong style={{ color: frame.firstBasementPosition === null ? 'var(--muted)' : 'var(--gold)' }}>
            {basementLabel}
          </strong>
        </div>
      </div>

      <ElevatorChartCanvas
        frame={frame}
        minFloorBound={finalFrame.minFloor}
        maxFloorBound={finalFrame.maxFloor}
      />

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
