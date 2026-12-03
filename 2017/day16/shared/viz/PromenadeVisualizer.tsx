import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, PromenadeSolver, type DanceTraceFrame } from '../index';
import { DancerStageView } from './DancerStageView';

export interface PromenadeVisualizerProps {
  readonly rawInput: string;
  readonly solver: PromenadeSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly DanceTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: PromenadeSolver): TraceState {
  try {
    const parsed = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive promenade visualizer for AoC 2017 Day 16 Parts 1 and 2. */
export function PromenadeVisualizer({ rawInput, solver }: PromenadeVisualizerProps) {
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
  const stepLabel = frame.mode === 'single-dance' ? 'Move' : 'Dances';

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">
          {stepLabel}: {frame.step.toLocaleString('en-US')} / {frame.totalSteps.toLocaleString('en-US')}
        </span>
        <span className={isFinal ? 'badge status-solved' : 'badge'}>
          Lineup: {frame.lineup}
        </span>
        <span className="badge" style={{ color: 'var(--gold)', borderColor: 'var(--gold)' }}>
          {frame.actionLabel}
        </span>
      </div>
      <DancerStageView frame={frame} isFinal={isFinal} />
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
