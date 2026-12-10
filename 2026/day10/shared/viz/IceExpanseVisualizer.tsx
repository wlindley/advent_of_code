import { useMemo, type ReactElement } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  IceExpanseSolver,
  type ExpanseRoutingPolicy,
  type ExpanseTraceStep,
  type IceRegion,
  type RegionPlan,
} from '../index';
import { IceExpanseCanvas } from './IceExpanseCanvas';

export interface IceExpanseVisualizerProps {
  readonly rawInput: string;
  readonly policy: ExpanseRoutingPolicy;
}

function renderMetricTile(label: string, value: string, highlight: boolean): ReactElement {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{label}</span>
      <strong className={highlight ? 'gold nowrap' : 'nowrap'}>{value}</strong>
    </div>
  );
}

function countSheltered(region: IceRegion, positions: readonly number[]): number {
  const shelterSet = new Set(region.shelters);
  let count = 0;
  for (const pos of positions) if (shelterSet.has(pos)) count += 1;
  return count;
}

function renderRegionRow(plan: RegionPlan, activeRegionIdx: number, region: IceRegion): ReactElement {
  const isActive = plan.regionIndex === activeRegionIdx;
  return (
    <tr key={plan.regionIndex} style={isActive ? { background: 'var(--bg)', fontWeight: 600 } : undefined}>
      <td className="nowrap">Region {plan.regionIndex + 1}</td>
      <td className="nowrap">{region.width} × {region.height}</td>
      <td className="nowrap">{region.robots.length}</td>
      <td className="nowrap"><code>{plan.minInstructions.toLocaleString()}</code></td>
    </tr>
  );
}

function renderRegionTable(
  plans: readonly RegionPlan[], regions: readonly IceRegion[], activeIdx: number,
): ReactElement {
  return (
    <div className="table-scroll">
      <table className="quality-table">
        <thead>
          <tr><th>Region</th><th>Grid Size</th><th>Robots</th><th>Min Instructions</th></tr>
        </thead>
        <tbody>{plans.map((p) => renderRegionRow(p, activeIdx, regions[p.regionIndex]!))}</tbody>
      </table>
    </div>
  );
}

function computeVisualState(rawInput: string, policy: ExpanseRoutingPolicy) {
  try {
    const solver = new IceExpanseSolver(policy);
    const expanse = solver.parse(rawInput);
    const plan = policy.solveExpanse(expanse);
    const steps = solver.trace(expanse, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true as const, expanse, plan, steps };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : String(error) };
  }
}

function renderMetricsGrid(
  policy: ExpanseRoutingPolicy, current: ExpanseTraceStep, region: IceRegion,
): ReactElement {
  const sheltered = countSheltered(region, current.positions);
  return (
    <div className="metrics-grid">
      {renderMetricTile(policy.metricLabel, current.productSoFar.toLocaleString(), true)}
      {renderMetricTile('Region', `${current.regionIndex + 1} / ${current.regionCount}`, false)}
      {renderMetricTile('Instructions', `${current.regionInstruction} / ${current.regionTotalInstructions}`, false)}
      {renderMetricTile('Sheltered', `${sheltered} / ${region.robots.length}`, false)}
      {renderMetricTile('Action', current.actionLabel, false)}
    </div>
  );
}

/** Interactive light-mode visualizer for 2026 Day 10 Icy Expanse robot evacuation. */
export function IceExpanseVisualizer({ rawInput, policy }: IceExpanseVisualizerProps) {
  const state = useMemo(() => computeVisualState(rawInput, policy), [rawInput, policy]);
  const steps = state.ok ? state.steps : [];
  const playback = usePlayback(steps.length, rawInput, 140);
  if (!state.ok) {
    return <div className="stack"><p className="error-text">Unable to visualize input: {state.message}</p></div>;
  }
  const current = steps[playback.step]!;
  const activeRegion = state.expanse.regions[current.regionIndex]!;
  return (
    <div className="stack">
      {renderMetricsGrid(policy, current, activeRegion)}
      <IceExpanseCanvas region={activeRegion} step={current} />
      <PlaybackControls
        step={playback.step} totalSteps={steps.length} isPlaying={playback.isPlaying} speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay} onStepChange={playback.setStep} onSpeedChange={playback.setSpeedMs}
      />
      {renderRegionTable(state.plan.regions, state.expanse.regions, current.regionIndex)}
    </div>
  );
}
