import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, PassphraseSolver, type PassphraseTraceFrame } from '../index';
import { PassphraseAuditView } from './PassphraseAuditView';

export interface PassphraseVisualizerProps {
  readonly rawInput: string;
  readonly solver: PassphraseSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly PassphraseTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: PassphraseSolver): TraceState {
  try {
    const parsed = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive passphrase audit visualizer for AoC 2017 Day 4 Parts 1 and 2. */
export function PassphraseVisualizer({ rawInput, solver }: PassphraseVisualizerProps) {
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
        <span className="badge">Total: {frame.totalPhrases.toLocaleString()}</span>
        <span className="badge">Inspected: {frame.inspectedCount.toLocaleString()}</span>
        <span className="badge status-solved">Valid: {frame.validCount.toLocaleString()}</span>
        <span className="badge status-blocked">Rejected: {frame.invalidCount.toLocaleString()}</span>
        {frame.totalSteps > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {frame.totalSteps.toLocaleString()} steps
          </span>
        )}
      </div>
      <PassphraseAuditView frame={frame} />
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
