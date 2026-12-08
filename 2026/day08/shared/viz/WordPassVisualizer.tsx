import { useMemo, type ReactElement } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  WordPassSolver,
  type BackstepHop,
  type WordPassPolicy,
  type WordPassTraceStep,
} from '../index';
import { WordPassCanvas } from './WordPassCanvas';

export interface WordPassVisualizerProps {
  readonly rawInput: string;
  readonly policy: WordPassPolicy;
}

function renderMetricTile(label: string, value: string, highlight = false): ReactElement {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{label}</span>
      <strong className={highlight ? 'gold nowrap' : 'nowrap'}>{value}</strong>
    </div>
  );
}

function renderHopRow(hop: BackstepHop, idx: number): ReactElement {
  return (
    <tr key={idx}>
      <td className="nowrap">#{idx + 1}</td>
      <td className="nowrap"><code>{hop.step.toString()}</code></td>
      <td className="nowrap"><code>[{hop.bandStart.toString()}, {hop.bandEnd.toString()}]</code></td>
      <td className="nowrap"><code>{hop.pos.toString()}</code></td>
      <td className="nowrap"><code>{hop.parentPos.toString()}</code></td>
    </tr>
  );
}

function renderHopTable(hops: readonly BackstepHop[]): ReactElement {
  return (
    <div className="table-scroll">
      <table className="quality-table">
        <thead>
          <tr><th>Hop</th><th>Step N</th><th>Generated Band</th><th>Pos</th><th>Parent Pos</th></tr>
        </thead>
        <tbody>{hops.map((hop, idx) => renderHopRow(hop, idx))}</tbody>
      </table>
    </div>
  );
}

function computeVisualState(rawInput: string, policy: WordPassPolicy) {
  try {
    const solver = new WordPassSolver(policy);
    const spec = solver.parse(rawInput);
    const steps = solver.trace(spec, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true as const, steps };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : String(error) };
  }
}

function renderMetricsGrid(policy: WordPassPolicy, current: WordPassTraceStep): ReactElement {
  return (
    <div className="metrics-grid">
      {renderMetricTile(policy.metricLabel, current.passwordSoFar, true)}
      {renderMetricTile('Character', `${current.charIndex + 1} / ${current.totalChars}`)}
      {renderMetricTile('Target Pos', current.lineage.targetPos.toString())}
      {renderMetricTile('Backtrack Hops', String(current.lineage.hops.length))}
      {renderMetricTile('Seed Origin', `seed[${current.lineage.seedIndex}] = ${current.lineage.char}`)}
    </div>
  );
}

/** Interactive light-mode visualizer for 2026 Day 8 Word Pass. */
export function WordPassVisualizer({ rawInput, policy }: WordPassVisualizerProps) {
  const state = useMemo(() => computeVisualState(rawInput, policy), [rawInput, policy]);
  const steps = state.ok ? state.steps : [];
  const playback = usePlayback(steps.length, rawInput, 180);
  if (!state.ok) {
    return <div className="stack"><p className="error-text">Unable to visualize input: {state.message}</p></div>;
  }
  const current = steps[playback.step]!;
  return (
    <div className="stack">
      {renderMetricsGrid(policy, current)}
      <WordPassCanvas step={current} />
      <PlaybackControls
        step={playback.step} totalSteps={steps.length} isPlaying={playback.isPlaying} speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay} onStepChange={playback.setStep} onSpeedChange={playback.setSpeedMs}
      />
      {renderHopTable(current.lineage.hops)}
    </div>
  );
}
