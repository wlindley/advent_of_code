import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, SpinlockSolver, type SpinlockTraceFrame } from '../index';
import { SpinlockRingCanvas } from './SpinlockRingCanvas';

export interface SpinlockVisualizerProps {
  readonly rawInput: string;
  readonly solver: SpinlockSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly SpinlockTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: SpinlockSolver): TraceState {
  try {
    const parsed = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive Spinlock visualizer for AoC 2017 Day 17 Parts 1 and 2. */
export function SpinlockVisualizer({ rawInput, solver }: SpinlockVisualizerProps) {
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
  const focusLabel = frame.mode === 'after-last' ? 'Next' : 'After 0';

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">
          Step: {frame.step.toLocaleString('en-US')} / {frame.totalSteps.toLocaleString('en-US')}
        </span>
        <span className="badge">Len: {frame.bufferLength.toLocaleString('en-US')}</span>
        <span className={isFinal ? 'badge status-solved' : 'badge'}>
          {focusLabel}: {frame.focusValue.toLocaleString('en-US')}
        </span>
      </div>
      <SpinlockRingCanvas frame={frame} isFinal={isFinal} />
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
