import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  RoomSecuritySolver,
  type RoomTraceFrame,
} from '../index';
import { RoomInspectionView } from './RoomInspectionView';

export interface RoomCipherVisualizerProps {
  readonly rawInput: string;
  readonly solver: RoomSecuritySolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly RoomTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: RoomSecuritySolver): TraceState {
  try {
    const rooms = solver.parse(rawInput);
    const frames = solver.trace(rooms, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive checksum and Caesar-shift room visualizer for AoC 2016 Day 4. */
export function RoomCipherVisualizer({ rawInput, solver }: RoomCipherVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 180);

  if (!traceState.ok || frames.length === 0) {
    const msg = traceState.ok ? 'No room entries found' : traceState.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {msg}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{frame.mode}</span>
        <span className="badge">Room {frame.step} / {frame.totalRooms}</span>
        <span className="badge status-solved">Real Rooms: {frame.realCountSoFar}</span>
        <span className="badge">Sector Sum: {frame.sectorSumSoFar.toLocaleString()}</span>
        {frame.isMatch && (
          <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
            Match Found: {frame.room.sectorId}
          </span>
        )}
        {frame.totalRooms > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {frame.totalRooms.toLocaleString()} rooms
          </span>
        )}
      </div>
      <RoomInspectionView frame={frame} />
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
