import { useMemo, type ReactElement } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  WorkshopSolver,
  type WorkshopQueryPolicy,
  type WorkshopTraceFrame,
} from '../index';
import { WorkshopCanvas } from './WorkshopCanvas';

export interface WorkshopVisualizerProps {
  readonly rawInput: string;
  readonly policy: WorkshopQueryPolicy;
}

function renderMetricTile(label: string, value: string, highlight: boolean): ReactElement {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{label}</span>
      <strong className={highlight ? 'gold nowrap' : 'nowrap'}>{value}</strong>
    </div>
  );
}

function renderMetrics(frame: WorkshopTraceFrame): ReactElement {
  const totalRooms = frame.gridSize * frame.gridSize;
  const dimStr = frame.mapDimension.toLocaleString();
  return (
    <div className="metrics-grid">
      {renderMetricTile('Shortest Path', frame.distance.toLocaleString(), true)}
      {renderMetricTile('Expansion Level', `${frame.expansion} / ${frame.totalExpansions}`, false)}
      {renderMetricTile('Expanded Map', `${dimStr} × ${dimStr}`, false)}
      {renderMetricTile('Traversed Subrooms', `${frame.pathSegments.length} / ${totalRooms}`, false)}
    </div>
  );
}

function computeTraceState(rawInput: string, policy: WorkshopQueryPolicy) {
  try {
    const solver = new WorkshopSolver(policy);
    const blueprint = solver.parse(rawInput);
    const frames = solver.trace(blueprint);
    return { ok: true as const, frames };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Interactive light-mode visualizer showing recursive expansion levels of the workshop. */
export function WorkshopVisualizer({ rawInput, policy }: WorkshopVisualizerProps) {
  const state = useMemo(() => computeTraceState(rawInput, policy), [rawInput, policy]);
  const frames = state.ok ? state.frames : [];
  const playback = usePlayback(frames.length, rawInput, 550);
  if (!state.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize workshop schematic: {state.message}</p>
      </div>
    );
  }
  const current = frames[Math.min(playback.step, frames.length - 1)]!;
  return (
    <div className="stack">
      {renderMetrics(current)}
      <WorkshopCanvas frame={current} />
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
