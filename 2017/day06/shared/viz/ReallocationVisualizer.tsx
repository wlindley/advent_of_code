import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, MemoryReallocationSolver, type ReallocationTraceFrame } from '../index';
import { MemoryBanksView } from './MemoryBanksView';

export interface ReallocationVisualizerProps {
  readonly rawInput: string;
  readonly solver: MemoryReallocationSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly ReallocationTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: MemoryReallocationSolver): TraceState {
  try {
    const banks = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(banks, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive memory-reallocation visualizer for AoC 2017 Day 6 Parts 1 and 2. */
export function ReallocationVisualizer({ rawInput, solver }: ReallocationVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 220);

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
        <span className="badge">Banks: {frame.banks.length.toLocaleString()}</span>
        <span className={frame.isRepeat ? 'badge status-solved' : 'badge'}>
          Cycle: {frame.cycle.toLocaleString()}
        </span>
        <span className="badge">Source Bank: {frame.sourceBank === null ? '—' : `#${frame.sourceBank}`}</span>
        <span className={frame.isRepeat ? 'badge status-solved' : 'badge'}>
          Loop Length: {frame.loopLength === null ? '—' : frame.loopLength.toLocaleString()}
        </span>
        {frame.totalSteps > frames.length && (
          <span className="muted">Sampled {frames.length} of {frame.totalSteps.toLocaleString()} states</span>
        )}
      </div>
      <MemoryBanksView frame={frame} />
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
