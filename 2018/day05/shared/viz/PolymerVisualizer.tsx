import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  PolymerSolver,
  type PolymerTraceFrame,
} from '../index';
import { PolymerChartSvg } from './PolymerChartSvg';

export interface PolymerVisualizerProps {
  readonly rawInput: string;
  readonly solver: PolymerSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly PolymerTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: PolymerSolver): TraceState {
  try {
    const chain = solver.parse(rawInput);
    const frames = solver.trace(chain, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TelemetryBadges({
  frame,
  sampledCount,
  policyLabel,
}: {
  readonly frame: PolymerTraceFrame;
  readonly sampledCount: number;
  readonly policyLabel: string;
}) {
  const done = frame.scannedUnits === frame.totalUnits;
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">
        {frame.mode === 'react' ? 'Units' : 'Trials'}:{' '}
        {frame.scannedUnits.toLocaleString()} / {frame.totalUnits.toLocaleString()}
      </span>
      {frame.mode === 'react' ? (
        <>
          <span className="badge">Reactions: {frame.reactionCount.toLocaleString()}</span>
          <span className={done ? 'badge status-solved' : 'badge'}>
            Stack: {frame.stackLength.toLocaleString()}
          </span>
        </>
      ) : (
        frame.bestUnitType !== null &&
        frame.bestLength !== null && (
          <span className={done ? 'badge status-solved' : 'badge'}>
            Best {frame.bestUnitType}/{frame.bestUnitType.toUpperCase()}:{' '}
            {frame.bestLength.toLocaleString()}
          </span>
        )
      )}
      {frame.totalUnits + 1 > sampledCount && (
        <span className="muted">
          Sampled {sampledCount} of {(frame.totalUnits + 1).toLocaleString()} states
        </span>
      )}
    </div>
  );
}

/** Shared interactive visualizer for AoC 2018 Day 5 Parts 1 and 2. */
export function PolymerVisualizer({ rawInput, solver }: PolymerVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 110);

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
        sampledCount={frames.length}
        policyLabel={solver.policyLabel}
      />
      <PolymerChartSvg
        frames={frames}
        currentIndex={playback.step}
        policyLabel={solver.policyLabel}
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
