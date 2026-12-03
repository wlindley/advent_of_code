import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  CubicleMazeSolver,
  DEFAULT_MAX_TRACE_STEPS,
  type MazeTraceFrame,
} from '../index';
import { CubicleMazeCanvas } from './CubicleMazeCanvas';

export interface CubicleMazeVisualizerProps {
  readonly rawInput: string;
  readonly solver: CubicleMazeSolver;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly MazeTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: CubicleMazeSolver): TraceResult {
  try {
    const favoriteNumber = solver.parse(rawInput);
    const frames = solver.trace(favoriteNumber, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function MazeMetrics({ frame, solver }: { readonly frame: MazeTraceFrame; readonly solver: CubicleMazeSolver }) {
  const isFinal = frame.depth + 1 === frame.totalWaves;
  const maxDepth = Math.max(0, frame.totalWaves - 1);
  return (
    <div className="meta-row">
      <span className="badge">Fav {frame.favoriteNumber}</span>
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        Wave {frame.depth} / {maxDepth}
      </span>
      <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
        Frontier {frame.frontierCount}
      </span>
      <span className="badge">Visited {frame.visitedCount}</span>
      {solver.mode === 'shortest-path' && frame.target !== null ? (
        <span className={isFinal ? 'badge status-solved' : 'badge'}>
          Target ({frame.target.x}, {frame.target.y}) · {isFinal ? `Steps ${frame.path.length - 1}` : 'Searching'}
        </span>
      ) : (
        <span className={isFinal ? 'badge status-solved' : 'badge'}>
          {isFinal ? `Reachable ${frame.visitedCount}` : `Flood ${frame.visitedCount}`}
        </span>
      )}
    </div>
  );
}

function MazeLegend({ hasTarget }: { readonly hasTarget: boolean }) {
  return (
    <div className="chart-legend muted" aria-label="Cubicle maze legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--text)' }} />
        Wall
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--accent)' }} />
        BFS Distance
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--gold)' }} />
        {hasTarget ? 'Frontier / Target' : 'Active Frontier'}
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--ok)' }} />
        {hasTarget ? 'Start (1,1) & Path' : 'Start (1,1)'}
      </span>
    </div>
  );
}

/** Shared interactive BFS wave visualizer for AoC 2016 Day 13 Parts 1 & 2. */
export function CubicleMazeVisualizer({ rawInput, solver }: CubicleMazeVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 90);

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
      <MazeMetrics frame={frame} solver={solver} />
      <CubicleMazeCanvas frame={frame} />
      <MazeLegend hasTarget={frame.target !== null} />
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
