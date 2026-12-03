import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  FabricSolver,
  type FabricPlan,
  type FabricTraceFrame,
} from '../index';
import { FabricCanvas } from './FabricCanvas';

export interface FabricVisualizerProps {
  readonly rawInput: string;
  readonly solver: FabricSolver;
}

type TraceState =
  | {
      readonly ok: true;
      readonly plan: FabricPlan;
      readonly frames: readonly FabricTraceFrame[];
    }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: FabricSolver): TraceState {
  try {
    const plan = solver.parse(rawInput);
    const frames = solver.trace(plan, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, plan, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TelemetryBadges({
  frame,
  plan,
  sampledCount,
  policyLabel,
}: {
  readonly frame: FabricTraceFrame;
  readonly plan: FabricPlan;
  readonly sampledCount: number;
  readonly policyLabel: string;
}) {
  const isIntactMode = frame.mode === 'intact-claim';
  const solved = isIntactMode ? frame.intactClaim !== null : frame.appliedCount === frame.totalClaims;
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">
        Claims {frame.appliedCount.toLocaleString()} / {plan.count.toLocaleString()}
      </span>
      <span className="badge">
        Sheet {frame.coverage.width}x{frame.coverage.height}
      </span>
      <span className={!isIntactMode && solved ? 'badge status-solved' : 'badge'}>
        Overlap: {frame.overlapInches.toLocaleString()} sq in
      </span>
      {frame.latestClaim !== null && (
        <span className="badge">Latest: #{frame.latestClaim.id}</span>
      )}
      {isIntactMode && (
        <span className={solved ? 'badge status-solved' : 'badge'}>
          {frame.intactClaim !== null ? `Intact: #${frame.intactClaim.id}` : 'Scanning Claims'}
        </span>
      )}
      {plan.count + 1 > sampledCount && (
        <span className="muted">
          Sampled {sampledCount} of {(plan.count + 1).toLocaleString()} states
        </span>
      )}
    </div>
  );
}

function FabricLegend({ showIntact }: { readonly showIntact: boolean }) {
  return (
    <div className="chart-legend muted" aria-label="Fabric color legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--bg)' }} />
        Unclaimed
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--accent)' }} />
        1 Claim
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--err)' }} />
        2+ Overlap
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '3px', borderTopColor: 'var(--ok)' }} />
        Latest Outline
      </span>
      {showIntact && (
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderTopWidth: '3px', borderTopColor: 'var(--gold)' }} />
          Intact Claim
        </span>
      )}
    </div>
  );
}

/** Shared interactive fabric quilt visualizer for AoC 2018 Day 3 Parts 1 and 2. */
export function FabricVisualizer({ rawInput, solver }: FabricVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 120);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  return (
    <div className="stack">
      <TelemetryBadges
        frame={frame}
        plan={traceState.plan}
        sampledCount={frames.length}
        policyLabel={solver.policyLabel}
      />
      <FabricCanvas frame={frame} />
      <FabricLegend showIntact={frame.mode === 'intact-claim'} />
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
