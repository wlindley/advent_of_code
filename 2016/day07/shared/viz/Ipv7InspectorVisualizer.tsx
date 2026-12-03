import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  Ipv7Solver,
  type Ipv7TraceFrame,
} from '../index';
import { Ipv7SegmentsView } from './Ipv7SegmentsView';

export interface Ipv7InspectorVisualizerProps {
  readonly rawInput: string;
  readonly solver: Ipv7Solver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly Ipv7TraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: Ipv7Solver): TraceState {
  try {
    const addresses = solver.parse(rawInput);
    const frames = solver.trace(addresses, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive IPv7 protocol inspector visualizer for AoC 2016 Day 7. */
export function Ipv7InspectorVisualizer({ rawInput, solver }: Ipv7InspectorVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 220);

  if (!traceState.ok || frames.length === 0) {
    const msg = traceState.ok ? 'No trace frames produced' : traceState.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {msg}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const protocolLabel = solver.mode === 'tls' ? 'TLS (ABBA)' : 'SSL (ABA / BAB)';
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{protocolLabel}</span>
        <span className="badge">
          Address {frame.step.toLocaleString()} / {frame.totalAddresses.toLocaleString()}
        </span>
        <span className="badge status-solved">
          Supported so far: {frame.supportedSoFar.toLocaleString()}
        </span>
        {frame.totalAddresses > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {frame.totalAddresses.toLocaleString()} addresses
          </span>
        )}
      </div>
      <Ipv7SegmentsView frame={frame} mode={solver.mode} />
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
