import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, TeleportationSolver, type TeleportationTraceFrame } from '../index';
import { TeleportationCanvas } from './TeleportationCanvas';

export interface TeleportationVisualizerProps {
  readonly rawInput: string;
  readonly solver: TeleportationSolver;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly TeleportationTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: TeleportationSolver): TraceResult {
  try {
    const bots = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(bots, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function LegendSwatch({ color, label }: { readonly color: string; readonly label: string }) {
  return (
    <span className="chart-legend-item">
      <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: color }} />
      {label}
    </span>
  );
}

/** Interactive 3-plane orthographic visualizer for AoC 2018 Day 23. */
export function TeleportationVisualizer({ rawInput, solver }: TeleportationVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 90);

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
        <span className="badge">{frame.bots.length} nanobots</span>
        <span className={isFinal ? 'badge status-solved' : 'badge'}>{frame.summary}</span>
      </div>
      <TeleportationCanvas frame={frame} />
      <div className="chart-legend muted" aria-label="Projection legend">
        <LegendSwatch color="var(--muted)" label="Nanobot" />
        <LegendSwatch color="var(--gold)" label={frame.mode === 'strongest-range' ? 'Strongest Bot' : 'Octree Box'} />
        <LegendSwatch color="var(--accent)" label={frame.mode === 'strongest-range' ? 'Signal Wave' : 'Intersecting Bots'} />
        <LegendSwatch color="var(--ok)" label={frame.mode === 'strongest-range' ? 'In Range' : 'Optimal Point'} />
      </div>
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
