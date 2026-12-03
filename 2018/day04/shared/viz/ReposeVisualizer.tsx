import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  ReposeRecordSolver,
  type GuardLogEntry,
  type GuardTraceFrame,
} from '../index';
import { SleepHeatmapSvg } from './SleepHeatmapSvg';

export interface ReposeVisualizerProps {
  readonly rawInput: string;
  readonly solver: ReposeRecordSolver;
}

type TraceState =
  | {
      readonly ok: true;
      readonly entries: readonly GuardLogEntry[];
      readonly frames: readonly GuardTraceFrame[];
    }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: ReposeRecordSolver): TraceState {
  try {
    const entries = solver.parse(rawInput);
    const frames = solver.trace(entries, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, entries, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TelemetryBadges({
  frame,
  sampledCount,
  policyLabel,
}: {
  readonly frame: GuardTraceFrame;
  readonly sampledCount: number;
  readonly policyLabel: string;
}) {
  const sel = frame.selection;
  const solved = frame.processedIntervals === frame.totalIntervals && sel !== null;
  const product = sel !== null ? sel.guardId * sel.minute : 0;

  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">
        Intervals {frame.processedIntervals.toLocaleString()} / {frame.totalIntervals.toLocaleString()}
      </span>
      <span className="badge">
        Guards: {frame.profiles.length.toLocaleString()}
      </span>
      {sel !== null && (
        <>
          <span className="badge">Guard #{sel.guardId}</span>
          <span className="badge">
            Minute 00:{String(sel.minute).padStart(2, '0')} ({sel.minuteSleepCount}x)
          </span>
          <span className={solved ? 'badge status-solved' : 'badge'}>
            Product: {product.toLocaleString()}
          </span>
        </>
      )}
      {frame.totalIntervals + 1 > sampledCount && (
        <span className="muted">
          Sampled {sampledCount} of {(frame.totalIntervals + 1).toLocaleString()} states
        </span>
      )}
    </div>
  );
}

function HeatmapLegend() {
  return (
    <div className="chart-legend muted" aria-label="Sleep heatmap legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--surface)' }} />
        Awake (0x)
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--accent)' }} />
        Sleep Frequency
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--gold)' }} />
        Selected Guard &amp; Minute
      </span>
    </div>
  );
}

/** Shared interactive sleep-heatmap visualizer for AoC 2018 Day 4 Parts 1 and 2. */
export function ReposeVisualizer({ rawInput, solver }: ReposeVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 120);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  return (
    <div className="stack">
      <TelemetryBadges
        frame={frame}
        sampledCount={frames.length}
        policyLabel={solver.policyLabel}
      />
      <SleepHeatmapSvg frame={frame} policyLabel={solver.policyLabel} />
      <HeatmapLegend />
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
