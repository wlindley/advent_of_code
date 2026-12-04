import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, GridClusterSolver, type GridClusterFrame } from '../index';
import { GridClusterCanvas } from './GridClusterCanvas';

export interface GridClusterVisualizerProps {
  readonly rawInput: string;
  readonly solver: GridClusterSolver;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly GridClusterFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: GridClusterSolver): TraceResult {
  try {
    const cluster = solver.parse(rawInput);
    const frames = solver.trace(cluster, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function ClusterMetrics({ frame }: { readonly frame: GridClusterFrame }) {
  const { cluster } = frame;
  const activeNode = frame.activeSourceIndex !== null ? cluster.nodeAtIndex(frame.activeSourceIndex) : null;
  const goalNode = cluster.nodeAtIndex(frame.goalIndex);
  return (
    <div className="meta-row">
      <span className="badge">
        Grid {cluster.width}&times;{cluster.height} ({cluster.nodeCount} nodes)
      </span>
      <span className="badge">Walls {frame.wallIndices.length}</span>
      {frame.mode === 'viable-pairs' ? (
        <>
          <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
            Source {activeNode !== null ? `(${activeNode.x},${activeNode.y}) ${activeNode.used}T` : '-'}
          </span>
          <span className="badge" style={{ borderColor: 'var(--ok)', color: 'var(--ok)' }}>
            Targets +{frame.viableTargetsForSource.length} &middot; Total {frame.cumulativeViablePairs}
          </span>
        </>
      ) : (
        <>
          <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
            Goal ({goalNode.x},{goalNode.y})
          </span>
          <span className={frame.goalIndex === frame.targetIndex ? 'badge status-solved' : 'badge'}>
            Moves {frame.movesExecuted} / {frame.totalMoves}
          </span>
        </>
      )}
    </div>
  );
}

function ClusterLegend({ mode }: { readonly mode: GridClusterFrame['mode'] }) {
  return (
    <div className="chart-legend muted" aria-label="Storage cluster legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--text)' }} />
        Wall
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--accent)' }} />
        {mode === 'viable-pairs' ? 'Active Source & Empty' : 'Empty Node & Trail'}
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--gold)' }} />
        Goal Data (G)
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--ok)' }} />
        {mode === 'viable-pairs' ? 'Viable Targets & (0,0)' : 'Target (0,0)'}
      </span>
    </div>
  );
}

/** Shared interactive storage cluster visualizer for AoC 2016 Day 22 Parts 1 & 2. */
export function GridClusterVisualizer({ rawInput, solver }: GridClusterVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 120);

  if (!trace.ok || frames.length === 0) {
    const message = trace.ok ? 'No trace frames produced' : trace.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  return (
    <div className="stack">
      <ClusterMetrics frame={frame} />
      <GridClusterCanvas frame={frame} />
      <ClusterLegend mode={frame.mode} />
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
