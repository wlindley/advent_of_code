import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  MineCartSolver,
  TrackMap,
  type CartTraceFrame,
} from '../index';
import { MineTrackCanvas } from './MineTrackCanvas';

export interface MineCartVisualizerProps {
  readonly rawInput: string;
  readonly solver: MineCartSolver;
}

type TraceResult =
  | { readonly ok: true; readonly track: TrackMap; readonly frames: readonly CartTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceResult(rawInput: string, solver: MineCartSolver): TraceResult {
  try {
    const track = solver.parse(rawInput);
    const frames = solver.trace(track, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, track, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function MineCartMetrics({
  frame,
  track,
  policyLabel,
}: {
  readonly frame: CartTraceFrame;
  readonly track: TrackMap;
  readonly policyLabel: string;
}) {
  const activeCount = frame.carts.filter((c) => c.alive).length;
  const targetLabel = frame.target === null ? 'Pending' : `${frame.target.x},${frame.target.y}`;
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">Tick {frame.tick}</span>
      <span className="badge">
        Active Carts {activeCount} / {track.cartCount}
      </span>
      <span className="badge">Crashes {frame.crashes.length}</span>
      <span className={frame.target === null ? 'badge' : 'badge status-solved'}>
        Target {targetLabel}
      </span>
    </div>
  );
}

function MineCartLegend() {
  return (
    <div className="chart-legend muted" aria-label="Track canvas legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '3px', borderTopColor: 'var(--border)' }} />
        Rails
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--accent)' }} />
        Active Cart
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--err)' }} />
        Crash Site
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '3px', borderTopColor: 'var(--gold)' }} />
        Target Coordinate
      </span>
    </div>
  );
}

/** Shared interactive track visualizer for AoC 2018 Day 13 Parts 1 & 2. */
export function MineCartVisualizer({ rawInput, solver }: MineCartVisualizerProps) {
  const trace = useMemo(() => buildTraceResult(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 100);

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
      <MineCartMetrics frame={frame} track={trace.track} policyLabel={solver.policyLabel} />
      <MineTrackCanvas track={trace.track} frame={frame} />
      <MineCartLegend />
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
