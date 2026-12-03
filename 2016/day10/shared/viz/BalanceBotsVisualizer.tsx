import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { BalanceBotsSolver, DEFAULT_MAX_TRACE_STEPS, type BotTraceFrame } from '../index';
import { FactoryFlowView } from './FactoryFlowView';

export interface BalanceBotsVisualizerProps {
  readonly rawInput: string;
  readonly solver: BalanceBotsSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly BotTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: BalanceBotsSolver): TraceState {
  try {
    const spec = solver.parse(rawInput);
    const frames = solver.trace(spec, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive Balance Bots trace visualizer for AoC 2016 Day 10. */
export function BalanceBotsVisualizer({ rawInput, solver }: BalanceBotsVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 180);

  if (!traceState.ok || frames.length === 0) {
    const msg = traceState.ok ? 'No trace frames produced' : traceState.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {msg}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const modeLabel = solver.mode === 'comparator' ? 'Comparator Query (Part 1)' : 'Output Product (Part 2)';

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{modeLabel}</span>
        <span className="badge">
          Event {frame.step} / {frame.totalEvents}
        </span>
        <span className="badge">Ready Queue: {frame.readyQueueSize}</span>
        <span className="badge">Outputs Filled: {frame.outputs.length}</span>
        {frame.totalEvents + 1 > frames.length && (
          <span style={{ color: 'var(--text-muted, var(--muted))', fontSize: '0.82rem' }}>
            Sampled {frames.length} of {frame.totalEvents + 1} states
          </span>
        )}
      </div>

      <FactoryFlowView frame={frame} />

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
