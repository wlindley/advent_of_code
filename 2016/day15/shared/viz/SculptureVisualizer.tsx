import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  KineticSculptureSolver,
  type SculptureMode,
  type SculptureTraceFrame,
} from '../index';
import { DiscShaftView } from './DiscShaftView';

export interface SculptureVisualizerProps {
  readonly rawInput: string;
  readonly solver: KineticSculptureSolver;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly SculptureTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: KineticSculptureSolver): TraceResult {
  try {
    const discs = solver.parse(rawInput);
    const frames = solver.trace(discs, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function SculptureMetrics({
  mode,
  frame,
}: {
  readonly mode: SculptureMode;
  readonly frame: SculptureTraceFrame;
}) {
  const isComplete = frame.capsuleDepth === frame.totalDiscs;
  return (
    <div className="meta-row">
      <span className="badge">{mode === 'extra-disc' ? 'Extra 11-slot disc' : 'Standard sculpture'}</span>
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        Press t = {frame.pressTime.toString()}
      </span>
      <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
        CRT period = {frame.period.toString()}
      </span>
      <span className="badge">
        Time T = {frame.currentTime.toString()} (t + {frame.capsuleDepth})
      </span>
      <span className={isComplete ? 'badge status-solved' : 'badge'}>
        {isComplete ? `Cleared ${frame.totalDiscs} discs` : `${frame.totalDiscs} discs`}
      </span>
    </div>
  );
}

/** Shared interactive kinetic sculpture visualizer for AoC 2016 Day 15. */
export function SculptureVisualizer({ rawInput, solver }: SculptureVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 550);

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
      <SculptureMetrics mode={solver.mode} frame={frame} />
      <DiscShaftView frame={frame} />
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
