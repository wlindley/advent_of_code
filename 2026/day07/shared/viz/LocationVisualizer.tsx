import { useMemo, type ReactElement } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  LocationSolver,
  type LocationPolicy,
  type LocationTraceStep,
} from '../index';
import { LocationCanvas } from './LocationCanvas';

const RECENT_LIMIT = 8;

export interface LocationVisualizerProps {
  readonly rawInput: string;
  readonly policy: LocationPolicy;
}

function renderMetricTile(label: string, value: string, highlight = false): ReactElement {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{label}</span>
      <strong className={highlight ? 'gold nowrap' : 'nowrap'}>{value}</strong>
    </div>
  );
}

function renderTraceRow(s: LocationTraceStep, activeIdx: number): ReactElement {
  return (
    <tr key={s.stepIndex} style={s.stepIndex === activeIdx ? { background: 'var(--bg)', fontWeight: 600 } : undefined}>
      <td className="nowrap">{s.resolvedCount} / {s.totalLocations}</td>
      <td className="nowrap"><code>{s.activeName}</code></td>
      <td className="nowrap">{s.kind}</td>
      <td className="nowrap"><code>{s.ruleText}</code></td>
      <td className="nowrap"><code>{s.activeCoord}</code></td>
    </tr>
  );
}

function renderRecentRows(steps: readonly LocationTraceStep[], activeIdx: number): ReactElement {
  const start = Math.max(0, activeIdx - (RECENT_LIMIT - 1));
  const visible = steps.slice(start, activeIdx + 1);
  return (
    <div className="table-scroll">
      <table className="quality-table">
        <thead>
          <tr><th>Step</th><th>Location</th><th>Kind</th><th>Rule</th><th>Coordinates</th></tr>
        </thead>
        <tbody>{visible.map((s) => renderTraceRow(s, activeIdx))}</tbody>
      </table>
    </div>
  );
}

function computeVisualState(rawInput: string, policy: LocationPolicy) {
  try {
    const solver = new LocationSolver(policy);
    const manual = solver.parse(rawInput);
    const plot = solver.buildPlot(manual);
    const steps = solver.trace(manual, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true as const, plot, steps };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : String(error) };
  }
}

function renderMetricsGrid(policy: LocationPolicy, current: LocationTraceStep): ReactElement {
  return (
    <div className="metrics-grid">
      {renderMetricTile(policy.metricLabel, current.answerSoFar, true)}
      {renderMetricTile('Resolved', `${current.resolvedCount} / ${current.totalLocations}`)}
      {renderMetricTile('Active Location', `${current.activeName} (${current.activeCoord})`)}
      {renderMetricTile('Rule', current.ruleText)}
      {renderMetricTile('DAG Depth', String(current.depth))}
    </div>
  );
}

/** Interactive light-mode visualizer for 2026 Day 7 location dependency resolution. */
export function LocationVisualizer({ rawInput, policy }: LocationVisualizerProps) {
  const state = useMemo(() => computeVisualState(rawInput, policy), [rawInput, policy]);
  const steps = state.ok ? state.steps : [];
  const playback = usePlayback(steps.length, rawInput, 90);
  if (!state.ok) {
    return <div className="stack"><p className="error-text">Unable to visualize input: {state.message}</p></div>;
  }
  const current = steps[playback.step]!;
  return (
    <div className="stack">
      {renderMetricsGrid(policy, current)}
      <LocationCanvas plot={state.plot} resolvedCount={current.resolvedCount} activeName={current.activeName} />
      <PlaybackControls
        step={playback.step} totalSteps={steps.length} isPlaying={playback.isPlaying} speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay} onStepChange={playback.setStep} onSpeedChange={playback.setSpeedMs}
      />
      {renderRecentRows(steps, playback.step)}
    </div>
  );
}
