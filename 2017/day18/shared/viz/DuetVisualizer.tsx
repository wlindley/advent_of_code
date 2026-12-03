import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  DuetSolver,
  type DuetProgram,
  type DuetTraceFrame,
} from '../index';
import { DuetStageView } from './DuetStageView';

export interface DuetVisualizerProps {
  readonly rawInput: string;
  readonly solver: DuetSolver;
}

type TraceState =
  | { readonly ok: true; readonly program: DuetProgram; readonly frames: readonly DuetTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: DuetSolver): TraceState {
  try {
    const program = solver.parse(rawInput);
    const frames = solver.trace(program, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, program, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive Duet VM visualizer for AoC 2017 Day 18 Parts 1 and 2. */
export function DuetVisualizer({ rawInput, solver }: DuetVisualizerProps) {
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
  const kpiLabel =
    frame.mode === 'sound'
      ? `Recovered: ${frame.recoveredFrequency === null ? '—' : frame.recoveredFrequency.toString()}`
      : `P1 Sends: ${frame.vms[1]!.sendCount}`;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge nowrap">
          Step: {frame.step.toLocaleString('en-US')} / {frame.totalSteps.toLocaleString('en-US')}
        </span>
        <span className="badge">{frame.mode === 'sound' ? 'Sound Mode' : 'Dual Channel'}</span>
        <span className={isFinal ? 'badge status-solved' : 'badge'}>{kpiLabel}</span>
      </div>
      <DuetStageView instructions={traceState.program.instructions} frame={frame} isFinal={isFinal} />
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
