import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  ElectromagneticMoatSolver,
  type BridgeComponent,
  type BridgeTraceFrame,
} from '../index';
import { BridgeSpanView } from './BridgeSpanView';

export interface BridgeVisualizerProps {
  readonly rawInput: string;
  readonly solver: ElectromagneticMoatSolver;
}

type TraceState =
  | {
      readonly ok: true;
      readonly components: readonly BridgeComponent[];
      readonly frames: readonly BridgeTraceFrame[];
      readonly maxPinSum: number;
      readonly finalStatesExplored: number;
    }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: ElectromagneticMoatSolver): TraceState {
  try {
    const components = solver.parse(rawInput);
    const frames = solver.trace(components, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    const maxPinSum = components.reduce((max, c) => Math.max(max, c.portA + c.portB), 0);
    const finalStatesExplored = frames[frames.length - 1]!.statesExplored;
    return { ok: true, components, frames, maxPinSum, finalStatesExplored };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive bridge span visualizer for AoC 2017 Day 24 Parts 1 and 2. */
export function BridgeVisualizer({ rawInput, solver }: BridgeVisualizerProps) {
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
          Milestone: {frame.step.toLocaleString('en-US')} / {frame.totalSteps.toLocaleString('en-US')}
        </span>
        <span className="badge">{frame.mode === 'strongest' ? 'Part 1: Strongest' : 'Part 2: Longest'}</span>
        <span className={isFinal ? 'badge status-solved' : 'badge'}>
          {isFinal ? `Best: ${frame.strength}` : `Current Best: ${frame.strength}`}
        </span>
      </div>
      <BridgeSpanView
        frame={frame}
        maxPinSum={traceState.maxPinSum}
        finalStatesExplored={traceState.finalStatesExplored}
        isFinal={isFinal}
      />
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
