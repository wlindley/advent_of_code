import { useMemo, type ReactElement } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  AirfieldGridSolver,
  DEFAULT_MAX_TRACE_STEPS,
  type AirfieldGridPolicy,
  type UnfoldTraceStep,
} from '../index';
import { AirfieldCanvas } from './AirfieldCanvas';

const RECENT_LIMIT = 8;

export interface AirfieldVisualizerProps {
  readonly rawInput: string;
  readonly policy: AirfieldGridPolicy;
}

function renderMetricTile(label: string, value: string, highlight = false): ReactElement {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{label}</span>
      <strong className={highlight ? 'gold nowrap' : 'nowrap'}>{value}</strong>
    </div>
  );
}

function renderRecentRows(steps: readonly UnfoldTraceStep[], activeIdx: number): ReactElement {
  const start = Math.max(0, activeIdx - (RECENT_LIMIT - 1));
  const visible = steps.slice(start, activeIdx + 1);
  return (
    <div className="table-scroll">
      <table className="quality-table">
        <thead>
          <tr>
            <th>Placed</th>
            <th>Coord</th>
            <th>Light ID</th>
            <th>Phase</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((s) => (
            <tr
              key={s.stepIndex}
              style={s.stepIndex === activeIdx ? { background: 'var(--bg)', fontWeight: 600 } : undefined}
            >
              <td className="nowrap">{s.placedCount} / {s.totalLights}</td>
              <td className="nowrap"><code>({s.activeRow}, {s.activeCol})</code></td>
              <td className="nowrap"><code>{s.activeLightId}</code></td>
              <td className="nowrap">{s.phase}</td>
              <td className="nowrap"><code>{s.answerSoFar}</code></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Interactive square-grid unfolding visualizer for 2026 Day 6. */
export function AirfieldVisualizer({ rawInput, policy }: AirfieldVisualizerProps) {
  const state = useMemo(() => {
    try {
      const solver = new AirfieldGridSolver(policy);
      const graph = solver.parse(rawInput);
      const grid = solver.unfold(graph);
      const steps = solver.trace(graph, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
      const highlights = policy.highlightCoords(grid);
      return { ok: true as const, grid, steps, highlights };
    } catch (error) {
      return { ok: false as const, message: error instanceof Error ? error.message : String(error) };
    }
  }, [rawInput, policy]);

  const steps = state.ok ? state.steps : [];
  const playback = usePlayback(steps.length, rawInput, 65);

  if (!state.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {state.message}</p>
      </div>
    );
  }

  const current = steps[playback.step]!;
  return (
    <div className="stack">
      <div className="metrics-grid">
        {renderMetricTile(policy.metricLabel, current.answerSoFar, true)}
        {renderMetricTile('Grid Size', `${current.side} × ${current.side}`)}
        {renderMetricTile('Untangled Lights', `${current.placedCount} / ${current.totalLights}`)}
        {renderMetricTile('Active Light', `${current.activeLightId} @ (${current.activeRow},${current.activeCol})`)}
        {renderMetricTile('Placement Phase', current.phase)}
      </div>
      <AirfieldCanvas
        grid={state.grid}
        placedCount={current.placedCount}
        activeCoord={{ row: current.activeRow, col: current.activeCol }}
        highlights={state.highlights}
      />
      <PlaybackControls
        step={playback.step}
        totalSteps={steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      {renderRecentRows(steps, playback.step)}
    </div>
  );
}
