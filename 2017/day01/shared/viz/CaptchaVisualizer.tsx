import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, InverseCaptchaSolver, type CaptchaTraceFrame } from '../index';
import { CaptchaRingCanvas } from './CaptchaRingCanvas';

export interface CaptchaVisualizerProps {
  readonly rawInput: string;
  readonly solver: InverseCaptchaSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly CaptchaTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: InverseCaptchaSolver): TraceState {
  try {
    const digits = solver.parse(rawInput);
    const frames = solver.trace(digits, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive circular ring visualizer for AoC 2017 Day 1 Parts 1 and 2. */
export function CaptchaVisualizer({ rawInput, solver }: CaptchaVisualizerProps) {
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
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{solver.policyLabel}</span>
        <span className="badge">Digits: {frame.digits.length.toLocaleString()}</span>
        <span className="badge">Offset: +{frame.offset.toLocaleString()}</span>
        <span className="badge">Matches: {frame.matchesSoFar.length.toLocaleString()}</span>
        <span className="badge status-solved">Running Sum: {frame.runningSum.toLocaleString()}</span>
        {frame.totalSteps + 1 > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {(frame.totalSteps + 1).toLocaleString()} steps
          </span>
        )}
      </div>
      <CaptchaRingCanvas frame={frame} />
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
