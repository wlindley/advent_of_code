import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, ImmuneSystemSolver, type CombatTraceFrame } from '../index';
import { CombatArenaView } from './CombatArenaView';

export interface ImmuneSystemVisualizerProps {
  readonly rawInput: string;
  readonly solver: ImmuneSystemSolver;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly CombatTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: ImmuneSystemSolver): TraceResult {
  try {
    const groups = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(groups, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Interactive battleground visualizer for AoC 2018 Day 24 ("Immune System Simulator 20XX"). */
export function ImmuneSystemVisualizer({ rawInput, solver }: ImmuneSystemVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 220);

  if (!trace.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {trace.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const isFinal = frame.step === frame.totalSteps - 1;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{solver.policyLabel}</span>
        <span className="badge">Round {frame.round}</span>
        {frame.boost > 0 && <span className="badge">Boost +{frame.boost}</span>}
        <span className={isFinal ? 'badge status-solved' : 'badge'}>{frame.summary}</span>
      </div>
      <CombatArenaView frame={frame} />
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
