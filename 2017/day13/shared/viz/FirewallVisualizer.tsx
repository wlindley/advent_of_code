import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, PacketScannersSolver, type FirewallTraceFrame } from '../index';
import { FirewallCanvas } from './FirewallCanvas';

export interface FirewallVisualizerProps {
  readonly rawInput: string;
  readonly solver: PacketScannersSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly FirewallTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: PacketScannersSolver): TraceState {
  try {
    const parsed = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive packet-scanner visualizer for AoC 2017 Day 13 Parts 1 and 2. */
export function FirewallVisualizer({ rawInput, solver }: FirewallVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 180);

  if (!traceState.ok) {
    return <div className="stack"><p className="error-text">Unable to visualize input: {traceState.message}</p></div>;
  }

  const frame = frames[playback.step]!;
  const isFinal = playback.step === frames.length - 1;
  const caughtText = frame.caughtSoFar.length === 0 ? 'None' : frame.caughtSoFar.join(', ');

  return (
    <div className="stack">
      <div className="meta-row">
        <span className={isFinal && solver.mode === 'safe-delay' ? 'badge status-solved' : 'badge'}>
          Delay: {frame.delay}
        </span>
        <span className="badge">Depth: {frame.packetDepth} / {frame.maxDepth}</span>
        <span className="badge">Caught: {caughtText}</span>
        <span className={isFinal && solver.mode === 'immediate-severity' ? 'badge status-solved' : 'badge'}>
          Severity: {frame.severitySoFar}
        </span>
      </div>
      <FirewallCanvas frame={frame} />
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
