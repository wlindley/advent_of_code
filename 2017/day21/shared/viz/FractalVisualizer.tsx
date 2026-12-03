import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  FractalArtSolver,
  type FractalTraceFrame,
  type RuleBook,
} from '../index';
import { FractalCanvas } from './FractalCanvas';

export interface FractalVisualizerProps {
  readonly rawInput: string;
  readonly solver: FractalArtSolver;
}

type TraceState =
  | { readonly ok: true; readonly book: RuleBook; readonly frames: readonly FractalTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: FractalArtSolver): TraceState {
  try {
    const book = solver.parse(rawInput);
    const frames = solver.trace(book, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, book, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive fractal-art playback visualizer for AoC 2017 Day 21. */
export function FractalVisualizer({ rawInput, solver }: FractalVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 260);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const isFinal = playback.step === frames.length - 1;
  const blockRule = frame.gridSize % 2 === 0 ? '2×2 → 3×3' : '3×3 → 4×4';

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge nowrap">Rules: {traceState.book.ruleCount}</span>
        <span className="badge nowrap">Next Cut: {blockRule}</span>
        <span className="badge nowrap">
          Grid: {frame.gridSize}×{frame.gridSize}
        </span>
        <span className={isFinal ? 'badge status-solved' : 'badge'}>
          Lit: {frame.litPixels.toLocaleString()}
        </span>
      </div>
      <FractalCanvas frame={frame} />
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
