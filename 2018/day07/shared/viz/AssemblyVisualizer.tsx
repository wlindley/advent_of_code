import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  AssemblySolver,
  DEFAULT_MAX_TRACE_STEPS,
  type AssemblyGraph,
  type AssemblyTraceFrame,
} from '../index';
import { SleighDagSvg } from './SleighDagSvg';

export interface AssemblyVisualizerProps<TAnswer> {
  readonly rawInput: string;
  readonly solver: AssemblySolver<TAnswer>;
}

type TraceState =
  | {
      readonly ok: true;
      readonly graph: AssemblyGraph;
      readonly frames: readonly AssemblyTraceFrame[];
    }
  | { readonly ok: false; readonly message: string };

function buildTraceState<TAnswer>(
  rawInput: string,
  solver: AssemblySolver<TAnswer>,
): TraceState {
  try {
    const graph = solver.parse(rawInput);
    const frames = solver.trace(graph, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, graph, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TelemetryBadges({
  frame,
  sampledCount,
  policyLabel,
}: {
  readonly frame: AssemblyTraceFrame;
  readonly sampledCount: number;
  readonly policyLabel: string;
}) {
  const solved = frame.stepIndex === sampledCount - 1 && frame.completedOrder.length === frame.totalSteps;
  const activeCount = frame.workers.filter((w) => w.step !== null).length;
  const readyLabel = frame.readySteps.length > 0 ? frame.readySteps.join('') : 'none';
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">
        {frame.mode === 'parallel' ? `Time ${frame.time}s` : `Picked ${frame.time}/${frame.totalSteps}`}
      </span>
      <span className="badge">Ready: {readyLabel}</span>
      {frame.workers.length > 0 && (
        <span className="badge">
          Active Workers: {activeCount}/{frame.workers.length}
        </span>
      )}
      <span className={solved ? 'badge status-solved' : 'badge'}>
        Order: {frame.completedOrder || '—'}
      </span>
    </div>
  );
}

function DagLegend({ showActive }: { readonly showActive: boolean }) {
  return (
    <div className="chart-legend muted" aria-label="Assembly DAG legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--ok)' }} />
        Completed
      </span>
      {showActive && (
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--accent)' }} />
          In Progress
        </span>
      )}
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--gold)' }} />
        Ready Queue
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--border)' }} />
        Waiting
      </span>
    </div>
  );
}

/** Shared interactive sleigh DAG visualizer for AoC 2018 Day 7 Parts 1 & 2. */
export function AssemblyVisualizer<TAnswer>({
  rawInput,
  solver,
}: AssemblyVisualizerProps<TAnswer>) {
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
      <SleighDagSvg graph={traceState.graph} frame={frame} policyLabel={solver.policyLabel} />
      <DagLegend showActive={frame.mode === 'parallel'} />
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
