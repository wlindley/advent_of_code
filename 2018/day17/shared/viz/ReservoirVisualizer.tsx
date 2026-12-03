import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  ReservoirSolver,
  type ReservoirTraceFrame,
} from '../index';
import { ReservoirCanvas } from './ReservoirCanvas';

export interface ReservoirVisualizerProps {
  readonly rawInput: string;
  readonly solver: ReservoirSolver;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly ReservoirTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: ReservoirSolver): TraceResult {
  try {
    const scan = solver.parse(rawInput);
    const frames = solver.trace(scan, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function ReservoirMetrics({
  frame,
  solver,
}: {
  readonly frame: ReservoirTraceFrame;
  readonly solver: ReservoirSolver;
}) {
  const { scan, settledCount, flowingCount, reachableCount, activeY, targetAnswer } = frame;
  const liveScore = solver.mode === 'settled-only' ? settledCount : reachableCount;
  return (
    <div className="meta-row">
      <span className="badge">{solver.policyLabel}</span>
      <span className="badge">
        Depth {scan.minY}..{scan.maxY} (y={activeY})
      </span>
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        Reachable {reachableCount}
      </span>
      <span className="badge" style={{ borderColor: 'var(--ok)', color: 'var(--ok)' }}>
        Settled (~) {settledCount}
      </span>
      <span className="badge">Flowing (|) {flowingCount}</span>
      <span className={targetAnswer === null ? 'badge' : 'badge status-solved'}>
        {targetAnswer === null ? `Live ${liveScore}` : `Answer ${targetAnswer}`}
      </span>
    </div>
  );
}

function ReservoirLegend() {
  return (
    <div className="chart-legend muted" aria-label="Reservoir cross-section legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--gold)' }} />
        Spring (+)
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--muted)' }} />
        Clay (#)
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--accent)' }} />
        Flowing (|)
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--text)' }} />
        Settled (~)
      </span>
    </div>
  );
}

/** Shared interactive reservoir flow visualizer for AoC 2018 Day 17 Parts 1 & 2. */
export function ReservoirVisualizer({ rawInput, solver }: ReservoirVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 110);

  if (!trace.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {trace.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  return (
    <div className="stack">
      <ReservoirMetrics frame={frame} solver={solver} />
      <ReservoirCanvas frame={frame} mode={solver.mode} />
      <ReservoirLegend />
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
