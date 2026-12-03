import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  OneTimePadSolver,
  type PadMode,
  type PadTraceFrame,
} from '../index';
import { KeyStreamView } from './KeyStreamView';

export interface OneTimePadVisualizerProps {
  readonly rawInput: string;
  readonly solver: OneTimePadSolver;
}

type TraceResult =
  | { readonly ok: true; readonly salt: string; readonly frames: readonly PadTraceFrame[] }
  | { readonly ok: false; readonly message: string };

const RECENT_KEY_WINDOW = 6;

function buildTrace(rawInput: string, solver: OneTimePadSolver): TraceResult {
  try {
    const salt = solver.parse(rawInput);
    const frames = solver.trace(salt, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, salt, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function PadMetrics({
  salt,
  mode,
  frame,
}: {
  readonly salt: string;
  readonly mode: PadMode;
  readonly frame: PadTraceFrame;
}) {
  const isFinal = frame.keyNumber === frame.totalKeys;
  return (
    <div className="meta-row">
      <span className="badge">Salt: {salt}</span>
      <span className="badge">{mode === 'stretched' ? '2016-round stretch' : 'Standard MD5'}</span>
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        Key #{frame.keyNumber} / {frame.totalKeys}
      </span>
      <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
        Index {frame.index} -&gt; {frame.confirmingIndex} (+{frame.gap})
      </span>
      <span className={isFinal ? 'badge status-solved' : 'badge'}>
        {isFinal ? `64th Key: ${frame.index}` : `Digit '${frame.digitChar}'`}
      </span>
    </div>
  );
}

/** Shared interactive one-time pad key-stream visualizer for AoC 2016 Day 14. */
export function OneTimePadVisualizer({ rawInput, solver }: OneTimePadVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 140);

  if (!trace.ok || frames.length === 0) {
    const message = trace.ok ? 'No trace frames produced' : trace.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const start = Math.max(0, playback.step - RECENT_KEY_WINDOW + 1);
  const recentFrames = frames.slice(start, playback.step + 1);

  return (
    <div className="stack">
      <PadMetrics salt={trace.salt} mode={solver.mode} frame={frame} />
      <KeyStreamView frame={frame} recentFrames={recentFrames} />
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
