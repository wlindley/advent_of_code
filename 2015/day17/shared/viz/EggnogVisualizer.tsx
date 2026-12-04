import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS, EggnogContainerSolver,
  type ContainerCountingPolicy, type EggnogTraceStep,
} from '../index';
import { EggnogDpCanvas } from './EggnogDpCanvas';

export interface EggnogVisualizerProps {
  readonly rawInput: string;
  readonly policy: ContainerCountingPolicy;
  readonly targetLiters: number;
}

type VisualizationState =
  | { readonly ok: true; readonly steps: readonly EggnogTraceStep[] }
  | { readonly ok: false; readonly message: string };

const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const PANEL_STYLE = {
  border: '1px solid var(--border)', borderRadius: '8px',
  background: 'var(--surface)', padding: '0.6rem 0.75rem',
} as const;

function buildVisualizationState(
  rawInput: string, policy: ContainerCountingPolicy, targetLiters: number,
): VisualizationState {
  try {
    const steps = new EggnogContainerSolver(policy, targetLiters).trace(rawInput, {
      maxSteps: DEFAULT_MAX_TRACE_STEPS,
    });
    return { ok: true, steps };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function MetricTile({ eyebrow, value, sub, color }: {
  readonly eyebrow: string; readonly value: string | number; readonly sub: string; readonly color?: string;
}) {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{eyebrow}</span>
      <strong style={color === undefined ? undefined : { color }}>{value}</strong>
      <span className="metric-sub">{sub}</span>
    </div>
  );
}

function DpMetrics({ step, policy }: {
  readonly step: EggnogTraceStep; readonly policy: ContainerCountingPolicy;
}) {
  const { snapshot } = step;
  const activeAnswer = policy.extractAnswer(snapshot);
  const kMinLabel = snapshot.minContainerCount === null ? '—' : `${snapshot.minContainerCount}`;
  const addedLabel = step.addedCapacity === null ? 'Initial' : `+${step.addedCapacity} L`;
  return (
    <div className="metrics-grid">
      <MetricTile eyebrow="Active Answer" value={activeAnswer.toLocaleString()} sub={policy.label} color="var(--accent)" />
      <MetricTile eyebrow="Total Combinations" value={snapshot.totalWays.toLocaleString()} sub={`Sum to ${step.targetLiters} L`} />
      <MetricTile eyebrow="Min Containers (k_min)" value={kMinLabel} sub="Fewest containers needed" color="var(--gold)" />
      <MetricTile eyebrow="Ways at k_min" value={snapshot.minContainerWays.toLocaleString()} sub="Optimal-count subsets" color="var(--ok)" />
      <MetricTile eyebrow="Containers Processed" value={`${step.containersProcessed} / ${step.totalContainers}`} sub={`Last added: ${addedLabel}`} />
    </div>
  );
}

function BreakdownRow({ k, ways, totalWays, isMin }: {
  readonly k: number; readonly ways: number; readonly totalWays: number; readonly isMin: boolean;
}) {
  const pct = totalWays > 0 ? `${((ways / totalWays) * 100).toFixed(1)}%` : '0.0%';
  return (
    <tr style={isMin ? { fontWeight: 700, background: 'var(--bg)' } : undefined}>
      <td>{k}</td>
      <td>{ways.toLocaleString()}</td>
      <td>{pct}</td>
      <td style={{ color: isMin ? 'var(--gold)' : 'var(--muted)' }}>{isMin ? 'Minimum k' : 'Valid'}</td>
    </tr>
  );
}

function CountBreakdownTable({ step }: { readonly step: EggnogTraceStep }) {
  const { waysByCount, totalWays, minContainerCount } = step.snapshot;
  const activeCounts = waysByCount.map((ways, k) => ({ k, ways })).filter((row) => row.ways > 0);
  return (
    <div style={PANEL_STYLE}>
      <span className="eyebrow" style={{ marginBottom: '0.35rem' }}>Combinations by Container Count (k)</span>
      <div className="table-scroll">
        <table className="quality-table" style={{ fontFamily: MONO_FONT }}>
          <thead>
            <tr><th>Containers (k)</th><th>Combinations</th><th>Share</th><th>Role</th></tr>
          </thead>
          <tbody>
            {activeCounts.length === 0 ? (
              <tr><td colSpan={4} style={{ color: 'var(--muted)' }}>No subsets sum to {step.targetLiters} L yet.</td></tr>
            ) : (
              activeCounts.map(({ k, ways }) => (
                <BreakdownRow key={k} k={k} ways={ways} totalWays={totalWays} isMin={k === minContainerCount} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Shared interactive 2D subset-sum DP visualizer for AoC 2015 Day 17. */
export function EggnogVisualizer({ rawInput, policy, targetLiters }: EggnogVisualizerProps) {
  const state = useMemo(
    () => buildVisualizationState(rawInput, policy, targetLiters),
    [rawInput, policy, targetLiters],
  );
  const steps = state.ok ? state.steps : [];
  const playback = usePlayback(steps.length, rawInput, 180);

  if (!state.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to parse container capacities: {state.message}</p>
      </div>
    );
  }

  const activeStep = steps[playback.step]!;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{policy.label}</span>
        <span className="badge">{`${activeStep.totalContainers} containers`}</span>
        <span className="badge">{`${targetLiters} L target`}</span>
      </div>
      <DpMetrics step={activeStep} policy={policy} />
      <EggnogDpCanvas step={activeStep} totalSteps={steps.length} policy={policy} />
      <PlaybackControls
        step={playback.step} totalSteps={steps.length} isPlaying={playback.isPlaying} speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay} onStepChange={playback.setStep} onSpeedChange={playback.setSpeedMs}
      />
      <CountBreakdownTable step={activeStep} />
    </div>
  );
}
