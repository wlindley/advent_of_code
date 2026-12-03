import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  DISK_GRID_SIZE,
  DiskDefragSolver,
  type DiskTraceFrame,
} from '../index';
import { DiskGridCanvas } from './DiskGridCanvas';

export interface DiskVisualizerProps {
  readonly rawInput: string;
  readonly solver: DiskDefragSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly DiskTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: DiskDefragSolver): TraceState {
  try {
    const parsed = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive disk-defragmentation visualizer for AoC 2017 Day 14 Parts 1 and 2. */
export function DiskVisualizer({ rawInput, solver }: DiskVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 140);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const isFinal = playback.step === frames.length - 1;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">
          Rows: {frame.rowsRevealed} / {DISK_GRID_SIZE}
        </span>
        <span className={isFinal && solver.mode === 'used-squares' ? 'badge status-solved' : 'badge'}>
          Used Squares: {frame.usedSoFar}
        </span>
        <span className={isFinal && solver.mode === 'region-count' ? 'badge status-solved' : 'badge'}>
          Regions: {frame.regionsRevealed}
        </span>
      </div>
      <DiskGridCanvas frame={frame} />
      <p className="muted">{frame.summary}</p>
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
