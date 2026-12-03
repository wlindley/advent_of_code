import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  StarsAlignSolver,
  type StarTraceFrame,
} from '../index';
import { StarSkySvg } from './StarSkySvg';

export interface StarsVisualizerProps<TAnswer> {
  readonly rawInput: string;
  readonly solver: StarsAlignSolver<TAnswer>;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly StarTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace<TAnswer>(rawInput: string, solver: StarsAlignSolver<TAnswer>): TraceResult {
  try {
    const field = solver.parse(rawInput);
    const frames = solver.trace(field, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TelemetryBadges({
  frame,
  policyLabel,
}: {
  readonly frame: StarTraceFrame;
  readonly policyLabel: string;
}) {
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">t = {frame.time.toLocaleString()}s</span>
      <span className="badge">Aligned t* = {frame.alignedTime.toLocaleString()}s</span>
      <span className="badge">
        Box: {frame.bounds.width.toLocaleString()} × {frame.bounds.height.toLocaleString()}
      </span>
      <span className={frame.isAligned ? 'badge status-solved' : 'badge'}>
        {frame.decodedMessage !== null ? `Message: ${frame.decodedMessage}` : 'Converging...'}
      </span>
    </div>
  );
}

function SkyLegend() {
  return (
    <div className="chart-legend muted" aria-label="Starfield legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--accent)' }} />
        Moving Stars
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--gold)' }} />
        Aligned Sky Message
      </span>
    </div>
  );
}

/** Shared interactive star-alignment visualizer for AoC 2018 Day 10 Parts 1 & 2. */
export function StarsVisualizer<TAnswer>({ rawInput, solver }: StarsVisualizerProps<TAnswer>) {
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
  return (
    <div className="stack">
      <TelemetryBadges frame={frame} policyLabel={solver.policyLabel} />
      <StarSkySvg frame={frame} />
      <SkyLegend />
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
