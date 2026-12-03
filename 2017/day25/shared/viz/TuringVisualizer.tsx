import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  TuringMachineSolver,
  type StateRule,
  type TuringTraceFrame,
} from '../index';
import { TuringTapeView } from './TuringTapeView';

export interface TuringVisualizerProps {
  readonly rawInput: string;
  readonly solver: TuringMachineSolver;
}

type TraceState =
  | {
      readonly ok: true;
      readonly states: readonly StateRule[];
      readonly frames: readonly TuringTraceFrame[];
    }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: TuringMachineSolver): TraceState {
  try {
    const blueprint = solver.parse(rawInput);
    const frames = solver.trace(blueprint, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, states: blueprint.states, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive Turing machine tape visualizer for AoC 2017 Day 25. */
export function TuringVisualizer({ rawInput, solver }: TuringVisualizerProps) {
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
  const isFinal = playback.step === frames.length - 1;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge nowrap">
          Sample: {frame.step.toLocaleString('en-US')} / {frame.totalSteps.toLocaleString('en-US')}
        </span>
        <span className="badge nowrap">State: {frame.currentState}</span>
        <span className={isFinal ? 'badge status-solved' : 'badge'}>
          {isFinal ? `Checksum: ${frame.onesCount.toLocaleString('en-US')}` : `Ones: ${frame.onesCount.toLocaleString('en-US')}`}
        </span>
      </div>
      <TuringTapeView frame={frame} states={traceState.states} isFinal={isFinal} />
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
