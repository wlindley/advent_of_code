import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  MemoryManeuverSolver,
  computeMetadataSum,
  computeNodeValues,
  type LicenseNode,
  type LicenseTraceFrame,
  type LicenseTree,
} from '../index';
import { LicenseTreeSvg } from './LicenseTreeSvg';

export interface LicenseVisualizerProps {
  readonly rawInput: string;
  readonly solver: MemoryManeuverSolver;
}

type TraceState =
  | {
      readonly ok: true;
      readonly tree: LicenseTree;
      readonly frames: readonly LicenseTraceFrame[];
      readonly order: readonly LicenseNode[];
      readonly valueById: ReadonlyMap<number, number>;
    }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: MemoryManeuverSolver): TraceState {
  try {
    const tree = solver.parse(rawInput);
    const frames = solver.trace(tree, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    const evalResult =
      solver.mode === 'metadata-sum' ? computeMetadataSum(tree) : computeNodeValues(tree);
    return {
      ok: true,
      tree,
      frames,
      order: evalResult.order,
      valueById: evalResult.valueById,
    };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TelemetryBadges({
  frame,
  sampledCount,
  policyLabel,
}: {
  readonly frame: LicenseTraceFrame;
  readonly sampledCount: number;
  readonly policyLabel: string;
}) {
  const solved = frame.stepIndex === sampledCount - 1 && frame.visitedNodes === frame.totalNodes;
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">
        Nodes: {frame.visitedNodes}/{frame.totalNodes}
      </span>
      <span className="badge">
        Active: #{frame.activeNodeId} (d={frame.activeDepth})
      </span>
      <span className="badge">Value: {frame.activeNodeValue}</span>
      <span className={solved ? 'badge status-solved' : 'badge'}>
        {frame.mode === 'metadata-sum' ? 'Sum' : 'Subtree'}: {frame.runningTotal}
      </span>
    </div>
  );
}

function LicenseLegend({ showReferenced }: { readonly showReferenced: boolean }) {
  return (
    <div className="chart-legend muted" aria-label="License tree legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--accent)' }} />
        Active Node
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--ok)' }} />
        Evaluated
      </span>
      {showReferenced && (
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--gold)' }} />
          Referenced Child
        </span>
      )}
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--border)' }} />
        Pending
      </span>
    </div>
  );
}

/** Shared interactive license tree visualizer for AoC 2018 Day 8 Parts 1 & 2. */
export function LicenseVisualizer({ rawInput, solver }: LicenseVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 220);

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
      <TelemetryBadges frame={frame} sampledCount={frames.length} policyLabel={solver.policyLabel} />
      <LicenseTreeSvg
        tree={traceState.tree}
        frame={frame}
        order={traceState.order}
        valueById={traceState.valueById}
        policyLabel={solver.policyLabel}
      />
      <LicenseLegend showReferenced={frame.mode === 'root-value'} />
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
