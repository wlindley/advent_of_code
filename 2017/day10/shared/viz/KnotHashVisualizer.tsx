import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, KnotHashSolver, type KnotTraceFrame } from '../index';
import { KnotRingCanvas } from './KnotRingCanvas';

export interface KnotHashVisualizerProps {
  readonly rawInput: string;
  readonly solver: KnotHashSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly KnotTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: KnotHashSolver): TraceState {
  try {
    const parsed = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive circular Knot Hash visualizer for AoC 2017 Day 10 Parts 1 and 2. */
export function KnotHashVisualizer({ rawInput, solver }: KnotHashVisualizerProps) {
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
  const isFinal = playback.step === frames.length - 1;
  const previewClass = isFinal ? 'badge status-solved' : 'badge';

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">Round: {frame.round} / {frame.totalRounds}</span>
        <span className="badge">Position: {frame.position}</span>
        <span className="badge">Skip: {frame.skip}</span>
        <span className={previewClass}>
          Preview: {frame.denseHex === null ? frame.answerPreview : frame.answerPreview.slice(0, 12)}
        </span>
        {frame.totalSteps > frames.length && (
          <span className="muted">Sampled {frames.length} of {frame.totalSteps.toLocaleString()} steps</span>
        )}
      </div>
      <KnotRingCanvas frame={frame} />
      {frame.denseHex !== null && (
        <div className="meta-row">
          <span className={isFinal ? 'badge status-solved' : 'badge'}>
            <code>{frame.denseHex}</code>
          </span>
        </div>
      )}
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
