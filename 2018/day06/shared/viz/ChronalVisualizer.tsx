import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  ChronalCoordinatesSolver,
  DEFAULT_MAX_TRACE_STEPS,
  type ChronalTraceFrame,
  type CoordinateField,
} from '../index';
import { VoronoiCanvas } from './VoronoiCanvas';

export interface ChronalVisualizerProps {
  readonly rawInput: string;
  readonly solver: ChronalCoordinatesSolver;
}

type TraceState =
  | {
      readonly ok: true;
      readonly field: CoordinateField;
      readonly frames: readonly ChronalTraceFrame[];
    }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: ChronalCoordinatesSolver): TraceState {
  try {
    const field = solver.parse(rawInput);
    const frames = solver.trace(field, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, field, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TelemetryBadges({
  frame,
  field,
  sampledCount,
  policyLabel,
}: {
  readonly frame: ChronalTraceFrame;
  readonly field: CoordinateField;
  readonly sampledCount: number;
  readonly policyLabel: string;
}) {
  const isVoronoi = frame.mode === 'voronoi';
  const solved = isVoronoi
    ? frame.revealCount === frame.totalPoints && frame.bestPointId !== null
    : frame.stepIndex === sampledCount - 1;
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">
        Points {frame.revealCount.toLocaleString()} / {field.count.toLocaleString()}
      </span>
      <span className="badge">
        Grid {frame.snapshot.width}x{frame.snapshot.height}
      </span>
      {isVoronoi ? (
        <span className={solved ? 'badge status-solved' : 'badge'}>
          Largest Finite: {frame.largestFiniteArea.toLocaleString()}
          {frame.bestPointId !== null ? ` (#${frame.bestPointId})` : ''}
        </span>
      ) : (
        <span className={solved ? 'badge status-solved' : 'badge'}>
          Safe (&lt; {(frame.distanceLimit ?? 0).toLocaleString()}): {frame.safeRegionSize.toLocaleString()}
        </span>
      )}
    </div>
  );
}

function ChronalLegend({ mode }: { readonly mode: ChronalTraceFrame['mode'] }) {
  if (mode === 'safe-region') {
    return (
      <div className="chart-legend muted" aria-label="Safe region legend">
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--ok)' }} />
          Within Distance Limit
        </span>
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--bg)' }} />
          Outside Limit
        </span>
      </div>
    );
  }
  return (
    <div className="chart-legend muted" aria-label="Voronoi territory legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--gold)' }} />
        Largest Finite
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--accent)' }} />
        Finite Region
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--border)' }} />
        Tie Ridge
      </span>
    </div>
  );
}

/** Shared interactive Voronoi & safe-region visualizer for AoC 2018 Day 6. */
export function ChronalVisualizer({ rawInput, solver }: ChronalVisualizerProps) {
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
  return (
    <div className="stack">
      <TelemetryBadges
        frame={frame}
        field={traceState.field}
        sampledCount={frames.length}
        policyLabel={solver.policyLabel}
      />
      <VoronoiCanvas frame={frame} field={traceState.field} />
      <ChronalLegend mode={frame.mode} />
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
