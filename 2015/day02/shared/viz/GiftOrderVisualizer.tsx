import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, GiftOrderSolver, type GiftOrderFrame } from '../index';
import { GiftBoxView } from './GiftBoxView';

export interface GiftOrderVisualizerProps {
  readonly rawInput: string;
  readonly solver: GiftOrderSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly GiftOrderFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: GiftOrderSolver): TraceState {
  try {
    const parsed = solver.parse(rawInput);
    const frames = solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive present-order visualizer for AoC 2015 Day 2. */
export function GiftOrderVisualizer({ rawInput, solver }: GiftOrderVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 140);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const extraLabel = solver.mode === 'paper'
    ? `Slack: +${frame.extraAmount.toLocaleString()} ${solver.unit}`
    : `Bow: +${frame.extraAmount.toLocaleString()} ${solver.unit}`;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{solver.policyLabel}</span>
        <span className="badge" style={{ color: 'var(--gold)' }}>{extraLabel}</span>
        {frame.totalBoxes > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {frame.totalBoxes.toLocaleString()} presents
          </span>
        )}
      </div>

      <div className="metrics-grid">
        <div className="metric-tile">
          <span className="eyebrow">Present Index</span>
          <strong>
            {(frame.boxIndex + 1).toLocaleString()} / {frame.totalBoxes.toLocaleString()}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Box Dimensions</span>
          <strong>
            {frame.box.l} × {frame.box.w} × {frame.box.h}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Present Requirement</span>
          <strong style={{ color: 'var(--accent)' }}>
            {frame.boxTotal.toLocaleString()} {solver.unit}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Running Order Total</span>
          <strong style={{ color: 'var(--ok)' }}>
            {frame.cumulativeTotal.toLocaleString()} {solver.unit}
          </strong>
        </div>
      </div>

      <GiftBoxView frame={frame} mode={solver.mode} unit={solver.unit} />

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
