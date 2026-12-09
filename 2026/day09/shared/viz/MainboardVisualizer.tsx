import { useMemo, type ReactElement } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  isPipeChar,
  MainboardSolver,
  type MainboardDeductionPolicy,
  type MainboardTraceStep,
} from '../index';
import { MainboardCanvas } from './MainboardCanvas';

const RECENT_LIMIT = 8;

export interface MainboardVisualizerProps {
  readonly rawInput: string;
  readonly policy: MainboardDeductionPolicy;
}

function renderMetricTile(label: string, value: string, highlight: boolean): ReactElement {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{label}</span>
      <strong className={highlight ? 'gold nowrap' : 'nowrap'}>{value}</strong>
    </div>
  );
}

function renderWaveRow(s: MainboardTraceStep, activeIdx: number): ReactElement {
  return (
    <tr key={s.stepIndex} style={s.stepIndex === activeIdx ? { background: 'var(--bg)', fontWeight: 600 } : undefined}>
      <td className="nowrap">{s.waveNumber} / {s.totalWaves}</td>
      <td className="nowrap">+{s.newlyDeducedCount}</td>
      <td className="nowrap">{s.knownCount} / {s.totalTraceTiles}</td>
      <td className="nowrap"><code>{s.printTimeSoFar.toLocaleString()}</code></td>
    </tr>
  );
}

function renderWaveTable(steps: readonly MainboardTraceStep[], activeIdx: number): ReactElement {
  const start = Math.max(0, activeIdx - (RECENT_LIMIT - 1));
  const visible = steps.slice(start, activeIdx + 1);
  return (
    <div className="table-scroll">
      <table className="quality-table">
        <thead>
          <tr><th>Wave</th><th>Deduced</th><th>Known Traces</th><th>Print Time (µs)</th></tr>
        </thead>
        <tbody>{visible.map((s) => renderWaveRow(s, activeIdx))}</tbody>
      </table>
    </div>
  );
}

function computeVisualState(rawInput: string, policy: MainboardDeductionPolicy) {
  try {
    const solver = new MainboardSolver(policy);
    const board = solver.parse(rawInput);
    const initialKnownIndices = new Set<number>();
    for (let i = 0; i < board.cells.length; i += 1) {
      if (isPipeChar(board.cells[i]!)) initialKnownIndices.add(i);
    }
    const steps = solver.trace(board, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true as const, steps, initialKnownIndices };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : String(error) };
  }
}

function renderMetricsGrid(policy: MainboardDeductionPolicy, current: MainboardTraceStep): ReactElement {
  return (
    <div className="metrics-grid">
      {renderMetricTile(policy.metricLabel, current.printTimeSoFar.toLocaleString(), true)}
      {renderMetricTile('Known Traces', `${current.knownCount} / ${current.totalTraceTiles}`, false)}
      {renderMetricTile('Wave', `${current.waveNumber} / ${current.totalWaves}`, false)}
      {renderMetricTile('Newly Deduced', `+${current.newlyDeducedCount}`, false)}
      {renderMetricTile('Board Size', `${current.width} × ${current.height}`, false)}
    </div>
  );
}

/** Interactive light-mode visualizer for 2026 Day 9 PCB trace deduction. */
export function MainboardVisualizer({ rawInput, policy }: MainboardVisualizerProps) {
  const state = useMemo(() => computeVisualState(rawInput, policy), [rawInput, policy]);
  const steps = state.ok ? state.steps : [];
  const playback = usePlayback(steps.length, rawInput, 220);
  if (!state.ok) {
    return <div className="stack"><p className="error-text">Unable to visualize input: {state.message}</p></div>;
  }
  const current = steps[playback.step]!;
  return (
    <div className="stack">
      {renderMetricsGrid(policy, current)}
      <MainboardCanvas step={current} initialKnownIndices={state.initialKnownIndices} />
      <PlaybackControls
        step={playback.step} totalSteps={steps.length} isPlaying={playback.isPlaying} speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay} onStepChange={playback.setStep} onSpeedChange={playback.setSpeedMs}
      />
      {renderWaveTable(steps, playback.step)}
    </div>
  );
}
