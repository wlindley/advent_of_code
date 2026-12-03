import { useMemo } from 'react';
import type { PuzzleSolver } from '../../../../shared/core';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type ForestGrid,
  type ForestTraceFrame,
  type TreeSquare,
} from '../index';
import { ForestCanvas } from './ForestCanvas';

export interface ForestVisualizerProps {
  readonly rawInput: string;
  readonly solver: PuzzleSolver<ForestGrid, number, ForestTraceFrame>;
  readonly policyLabel: string;
  readonly resetScope: string;
}

function formatActiveSquare(square: TreeSquare | null): string {
  if (square === null) return 'Active: none';
  const corners = square.corners.map((c) => `(${c.x},${c.y})`).join(' ');
  return `Active: ${corners} · side²=${square.sideSquared}`;
}

/** Shared interactive forest square detection visualizer for Day 3. */
export function ForestVisualizer({
  rawInput,
  solver,
  policyLabel,
  resetScope,
}: ForestVisualizerProps) {
  const traceState = useMemo(() => {
    try {
      const grid = solver.parse(rawInput);
      const frames = solver.trace!(grid, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
      return { ok: true as const, grid, frames };
    } catch (error) {
      return { ok: false as const, message: error instanceof Error ? error.message : String(error) };
    }
  }, [rawInput, solver]);

  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, `${resetScope}:${rawInput}`, 140);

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
      <div className="meta-row">
        <span className="badge">
          Grid: {traceState.grid.width} × {traceState.grid.height}
        </span>
        <span className="badge">Trees: {traceState.grid.treeCount}</span>
        <span className="badge status-solved">
          Squares Found: {frame.discoveredCount} / {frame.totalSquares}
        </span>
        <span className="badge">{formatActiveSquare(frame.activeSquare)}</span>
        <span className="muted">{policyLabel}</span>
      </div>
      <ForestCanvas grid={traceState.grid} frame={frame} />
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
