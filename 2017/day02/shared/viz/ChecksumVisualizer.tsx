import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { CorruptionChecksumSolver, DEFAULT_MAX_TRACE_STEPS, type ChecksumTraceFrame } from '../index';
import { SpreadsheetView } from './SpreadsheetView';

export interface ChecksumVisualizerProps {
  readonly rawInput: string;
  readonly solver: CorruptionChecksumSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly ChecksumTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: CorruptionChecksumSolver): TraceState {
  try {
    const grid = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(grid, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive spreadsheet visualizer for AoC 2017 Day 2 Parts 1 and 2. */
export function ChecksumVisualizer({ rawInput, solver }: ChecksumVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 180);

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
        <span className="badge">Rows: {frame.totalSteps.toLocaleString()}</span>
        <span className="badge">Policy: {solver.policyLabel}</span>
        <span className="badge">
          Scanned: {frame.completedRows.length.toLocaleString()} / {frame.totalSteps.toLocaleString()}
        </span>
        <span className="badge status-solved">Checksum: {frame.runningTotal.toLocaleString()}</span>
        {frame.totalSteps + 1 > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {(frame.totalSteps + 1).toLocaleString()} steps
          </span>
        )}
      </div>
      <SpreadsheetView frame={frame} />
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
