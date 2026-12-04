import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  buildRouteTrace,
  DistanceGraph,
  solveHamiltonianPath,
  type RouteLeg,
  type RouteObjective,
  type RouteSolution,
  type RouteTraceStep,
} from '../index';
import { RouteGraphCanvas } from './RouteGraphCanvas';

export interface RouteVisualizerProps {
  readonly rawInput: string;
  readonly objective: RouteObjective;
}

type VisualizationState =
  | {
      readonly ok: true;
      readonly graph: DistanceGraph;
      readonly solution: RouteSolution;
      readonly steps: readonly RouteTraceStep[];
    }
  | { readonly ok: false; readonly message: string };

const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const PANEL_STYLE = {
  border: '1px solid var(--border)',
  borderRadius: '8px',
  background: 'var(--surface)',
  padding: '0.6rem 0.75rem',
} as const;

function buildVisualizationState(rawInput: string, objective: RouteObjective): VisualizationState {
  try {
    const graph = DistanceGraph.parse(rawInput);
    const solution = solveHamiltonianPath(graph, objective);
    const steps = buildRouteTrace(solution, 500);
    return { ok: true, graph, solution, steps };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function MetricTile({
  eyebrow,
  value,
  sub,
  color,
}: {
  readonly eyebrow: string;
  readonly value: string | number;
  readonly sub: string;
  readonly color?: string;
}) {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{eyebrow}</span>
      <strong style={color === undefined ? undefined : { color }}>{value}</strong>
      <span className="metric-sub">{sub}</span>
    </div>
  );
}

function RouteMetrics({ solution, step }: { readonly solution: RouteSolution; readonly step: RouteTraceStep }) {
  const currentCity = solution.cities[step.visitedCount - 1]!;
  const legLabel =
    step.activeLeg === null
      ? `Start at ${currentCity}`
      : `${step.activeLeg.from} -> ${step.activeLeg.to} (+${step.activeLeg.distance})`;
  return (
    <div className="metrics-grid">
      <MetricTile eyebrow="Optimal Distance" value={solution.totalDistance} sub={solution.objective.label} color="var(--ok)" />
      <MetricTile eyebrow="Cumulative Distance" value={step.cumulativeDistance} sub={legLabel} color="var(--accent)" />
      <MetricTile eyebrow="Cities Visited" value={`${step.visitedCount} / ${step.totalCities}`} sub={`Current: ${currentCity}`} />
      <MetricTile eyebrow="DP States Evaluated" value={solution.dpStatesEvaluated} sub="Held-Karp bitmask DP" color="var(--gold)" />
    </div>
  );
}

function RouteLegRow({
  leg,
  index,
  isActive,
  isReached,
}: {
  readonly leg: RouteLeg;
  readonly index: number;
  readonly isActive: boolean;
  readonly isReached: boolean;
}) {
  return (
    <tr style={{ color: isActive ? 'var(--gold)' : isReached ? 'var(--accent)' : 'var(--muted)', fontWeight: isActive ? 700 : 400 }}>
      <td>#{index + 1}</td>
      <td>{leg.from}</td>
      <td>{leg.to}</td>
      <td>{leg.distance}</td>
      <td>{leg.cumulativeDistance}</td>
    </tr>
  );
}

function RouteLegsTable({
  legs,
  activeLeg,
  visitedCount,
}: {
  readonly legs: readonly RouteLeg[];
  readonly activeLeg: RouteLeg | null;
  readonly visitedCount: number;
}) {
  return (
    <div style={PANEL_STYLE}>
      <span className="eyebrow" style={{ marginBottom: '0.35rem' }}>Optimal Route Legs</span>
      <div className="table-scroll">
        <table className="quality-table" style={{ fontFamily: MONO_FONT }}>
          <thead>
            <tr><th>Leg</th><th>From</th><th>To</th><th>Distance</th><th>Cumulative</th></tr>
          </thead>
          <tbody>
            {legs.map((leg, index) => (
              <RouteLegRow
                key={`${leg.fromIndex}-${leg.toIndex}`}
                leg={leg}
                index={index}
                isActive={activeLeg !== null && index === visitedCount - 2}
                isReached={index < visitedCount - 1}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Shared interactive Hamiltonian route visualizer for AoC 2015 Day 9. */
export function RouteVisualizer({ rawInput, objective }: RouteVisualizerProps) {
  const state = useMemo(() => buildVisualizationState(rawInput, objective), [rawInput, objective]);
  const steps = state.ok ? state.steps : [];
  const playback = usePlayback(steps.length, rawInput, 500);
  if (!state.ok) {
    return <div className="stack"><p className="error-text">Unable to parse distance graph: {state.message}</p></div>;
  }
  const activeStep = steps[playback.step]!;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{objective.label}</span>
        <span className="badge">{state.graph.cityCount} cities · {state.graph.edgeCount} edges</span>
      </div>
      <RouteMetrics solution={state.solution} step={activeStep} />
      <RouteGraphCanvas graph={state.graph} solution={state.solution} step={activeStep} />
      <RouteLegsTable legs={state.solution.legs} activeLeg={activeStep.activeLeg} visitedCount={activeStep.visitedCount} />
      <PlaybackControls
        step={playback.step}
        totalSteps={steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
    </div>
  );
}
