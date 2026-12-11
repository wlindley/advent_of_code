import { useMemo, type ReactElement } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  WarehouseSolver,
  type WarehousePolicy,
  type WarehouseTraceStep,
} from '../index';
import { WarehouseCanvas } from './WarehouseCanvas';

const RECENT_LIMIT = 8;

export interface WarehouseVisualizerProps {
  readonly rawInput: string;
  readonly policy: WarehousePolicy;
}

function renderMetricTile(label: string, value: string, highlight: boolean): ReactElement {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{label}</span>
      <strong className={highlight ? 'gold nowrap' : 'nowrap'}>{value}</strong>
    </div>
  );
}

function renderStepRow(step: WarehouseTraceStep, activeIdx: number): ReactElement {
  const isActive = step.stepIndex === activeIdx;
  return (
    <tr key={step.stepIndex} style={isActive ? { background: 'var(--bg)', fontWeight: 600 } : undefined}>
      <td className="nowrap">{step.instructionIndex}</td>
      <td className="nowrap"><code>{step.instructionText}</code></td>
      <td className="nowrap">{step.detailLabel}</td>
      <td className="nowrap"><code>{step.after.toLocaleString()}</code></td>
    </tr>
  );
}

function renderHistoryTable(
  steps: readonly WarehouseTraceStep[], activeIdx: number, secondaryLabel: string,
): ReactElement {
  const start = Math.max(0, activeIdx - (RECENT_LIMIT - 1));
  const visible = steps.slice(start, activeIdx + 1);
  return (
    <div className="table-scroll">
      <table className="quality-table">
        <thead>
          <tr><th>Line</th><th>Instruction</th><th>{secondaryLabel}</th><th>Accumulator</th></tr>
        </thead>
        <tbody>{visible.map((s) => renderStepRow(s, activeIdx))}</tbody>
      </table>
    </div>
  );
}

function renderMetricsGrid(policy: WarehousePolicy, current: WarehouseTraceStep): ReactElement {
  return (
    <div className="metrics-grid">
      {renderMetricTile(policy.metricLabel, current.metricValue.toLocaleString(), true)}
      {renderMetricTile('Accumulator', current.after.toLocaleString(), false)}
      {renderMetricTile('Line', `${current.instructionIndex}`, false)}
      {renderMetricTile(policy.secondaryLabel, current.detailLabel, false)}
      {renderMetricTile('Instruction', current.instructionText, false)}
    </div>
  );
}

function computeVisualState(rawInput: string, policy: WarehousePolicy) {
  try {
    const solver = new WarehouseSolver(policy);
    const program = solver.parse(rawInput);
    const steps = solver.trace(program, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true as const, steps };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Interactive light-mode visualizer for 2026 Day 11 warehouse instruction evaluation. */
export function WarehouseVisualizer({ rawInput, policy }: WarehouseVisualizerProps) {
  const state = useMemo(() => computeVisualState(rawInput, policy), [rawInput, policy]);
  const steps = state.ok ? state.steps : [];
  const playback = usePlayback(steps.length, rawInput, 120);
  if (!state.ok) {
    return <div className="stack"><p className="error-text">Unable to visualize input: {state.message}</p></div>;
  }
  const current = steps[playback.step]!;
  return (
    <div className="stack">
      {renderMetricsGrid(policy, current)}
      <WarehouseCanvas steps={steps} activeIndex={playback.step} />
      <PlaybackControls
        step={playback.step} totalSteps={steps.length} isPlaying={playback.isPlaying} speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay} onStepChange={playback.setStep} onSpeedChange={playback.setSpeedMs}
      />
      {renderHistoryTable(steps, playback.step, policy.secondaryLabel)}
    </div>
  );
}
