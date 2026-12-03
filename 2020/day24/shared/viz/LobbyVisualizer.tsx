import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type LobbyLayoutSolver,
  type LobbyTraceFrame,
} from '../index';
import { HexFloorCanvas } from './HexFloorCanvas';

export interface LobbyVisualizerProps {
  readonly rawInput: string;
  readonly solver: LobbyLayoutSolver;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly LobbyTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: LobbyLayoutSolver): TraceResult {
  try {
    const plan = solver.parse(rawInput);
    const frames = solver.trace(plan, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function LobbyTelemetry({ label, frame }: { readonly label: string; readonly frame: LobbyTraceFrame }) {
  const statusClass = frame.isFinal ? 'status-solved' : 'status-in_progress';
  const stepLabel = frame.phase === 'flip'
    ? `Flip ${frame.step} / ${frame.totalSteps}`
    : `Day ${frame.step} / ${frame.totalSteps}`;

  return (
    <div className="meta-row">
      <span className="badge">{label}</span>
      <span className={`badge ${statusClass}`}>{`${stepLabel}${frame.isFinal ? ' · Final' : ''}`}</span>
      <span className={`badge ${frame.isFinal ? 'status-solved' : ''}`}>{`Black: ${frame.blackCount}`}</span>
      {frame.focusTile && (
        <span className="badge">{`Focus: (${frame.focusTile.q}, ${frame.focusTile.r})`}</span>
      )}
      {frame.bornCount > 0 && <span className="badge">{`+${frame.bornCount} black`}</span>}
      {frame.dyingCount > 0 && <span className="badge">{`-${frame.dyingCount} white`}</span>}
    </div>
  );
}

/** Shared interactive playback visualizer for AoC 2020 Day 24 Lobby Layout. */
export function LobbyVisualizer({ rawInput, solver }: LobbyVisualizerProps) {
  const state = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = state.ok ? state.frames : [];
  const playback = usePlayback(frames.length, `${solver.policy.id}:${rawInput}`, 160);
  const frame = frames[playback.step];

  if (!state.ok || !frame) {
    return (
      <div className="stack">
        <p className="error-text">{`Unable to visualize input: ${state.ok ? 'No trace frames' : state.message}`}</p>
      </div>
    );
  }

  return (
    <div className="stack">
      <LobbyTelemetry label={solver.policy.label} frame={frame} />
      <HexFloorCanvas frame={frame} />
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
