import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  CoprocessorSolver,
  DEFAULT_MAX_TRACE_STEPS,
  type CoprocessorProgram,
  type CoprocessorTraceFrame,
} from '../index';
import { CoprocessorStageView } from './CoprocessorStageView';

export interface CoprocessorVisualizerProps {
  readonly rawInput: string;
  readonly solver: CoprocessorSolver;
}

type TraceState =
  | { readonly ok: true; readonly program: CoprocessorProgram; readonly frames: readonly CoprocessorTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: CoprocessorSolver): TraceState {
  try {
    const program = solver.parse(rawInput);
    const frames = solver.trace(program, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, program, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive Coprocessor VM visualizer for AoC 2017 Day 23 Parts 1 and 2. */
export function CoprocessorVisualizer({ rawInput, solver }: CoprocessorVisualizerProps) {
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
    frame.mode === 'debug'
      ? `Mul Count: ${frame.mulCount.toString()}`
      : `Register h: ${frame.registers.h.toString()}`;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge nowrap">
          Step: {frame.step.toLocaleString('en-US')} / {frame.totalSteps.toLocaleString('en-US')}
        </span>
        <span className="badge">{frame.mode === 'debug' ? 'Debug Mode (a=0)' : 'Release Mode (a=1)'}</span>
        <span className={isFinal ? 'badge status-solved' : 'badge'}>{kpiLabel}</span>
      </div>
      <CoprocessorStageView program={traceState.program} frame={frame} isFinal={isFinal} />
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
