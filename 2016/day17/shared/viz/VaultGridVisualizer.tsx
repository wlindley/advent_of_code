import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  VaultNavigatorSolver,
  type VaultSearchMode,
  type VaultTraceFrame,
} from '../index';
import { VaultRoomView } from './VaultRoomView';

export interface VaultGridVisualizerProps<TAnswer> {
  readonly rawInput: string;
  readonly solver: VaultNavigatorSolver<TAnswer>;
}

type TraceResult =
  | { readonly ok: true; readonly passcode: string; readonly frames: readonly VaultTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace<TAnswer>(rawInput: string, solver: VaultNavigatorSolver<TAnswer>): TraceResult {
  try {
    const passcode = solver.parse(rawInput);
    const frames = solver.trace(passcode, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, passcode, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function VaultMetrics({
  passcode,
  mode,
  frame,
}: {
  readonly passcode: string;
  readonly mode: VaultSearchMode;
  readonly frame: VaultTraceFrame;
}) {
  return (
    <div className="meta-row">
      <span className="badge">Passcode: {passcode}</span>
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        {mode === 'shortest' ? 'BFS Shortest Path' : 'DFS Longest Path'}
      </span>
      <span className="badge">
        Explored: {frame.exploredStates.toLocaleString()} states
      </span>
      <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
        Vault hits: {frame.reachedCount.toLocaleString()}
      </span>
      <span className={frame.atVault ? 'badge status-solved' : 'badge'}>
        {frame.atVault ? `Vault (3,3) in ${frame.totalSteps}` : `Room (${frame.x},${frame.y})`}
      </span>
    </div>
  );
}

/** Shared interactive 4x4 MD5-vault visualizer for AoC 2016 Day 17. */
export function VaultGridVisualizer<TAnswer>({ rawInput, solver }: VaultGridVisualizerProps<TAnswer>) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 260);

  if (!trace.ok || frames.length === 0) {
    const message = trace.ok ? 'No trace frames produced' : trace.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;

  return (
    <div className="stack">
      <VaultMetrics passcode={trace.passcode} mode={solver.mode} frame={frame} />
      <VaultRoomView frame={frame} />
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
