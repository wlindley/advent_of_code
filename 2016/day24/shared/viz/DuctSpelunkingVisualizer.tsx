import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  DuctSpelunkingSolver,
  type DuctMap,
  type DuctTraceFrame,
} from '../index';
import { DuctMazeCanvas } from './DuctMazeCanvas';

export interface DuctSpelunkingVisualizerProps {
  readonly rawInput: string;
  readonly solver: DuctSpelunkingSolver;
}

type TraceState =
  | { readonly ok: true; readonly map: DuctMap; readonly frames: readonly DuctTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: DuctSpelunkingSolver): TraceState {
  try {
    const map = solver.parse(rawInput);
    const frames = solver.trace(map, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, map, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function formatTourOrder(map: DuctMap, order: readonly number[]): string {
  return order.map((id) => map.pois[id]?.digit ?? String(id)).join(' → ');
}

function DuctMetrics({ map, frame }: { readonly map: DuctMap; readonly frame: DuctTraceFrame }) {
  const fromDigit = map.pois[frame.activeLegFrom]?.digit ?? String(frame.activeLegFrom);
  const toDigit = map.pois[frame.activeLegTo]?.digit ?? String(frame.activeLegTo);
  const allVisited = frame.visitedPoiIds.length === map.pois.length;
  const isComplete = frame.stepIndex === frame.totalSteps;

  return (
    <div className="metrics-grid" aria-label="Air duct spelunking metrics">
      <div className="metric-tile">
        <span className="eyebrow">Step / Total</span>
        <strong style={{ color: 'var(--accent)', fontSize: '1.05rem' }}>
          {frame.stepIndex} / {frame.totalSteps}
        </strong>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Visited POIs</span>
        <strong style={{ color: allVisited ? 'var(--ok)' : 'var(--gold)', fontSize: '1.05rem' }}>
          {frame.visitedPoiIds.length} / {map.pois.length}
        </strong>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Active Leg</span>
        <strong style={{ color: isComplete ? 'var(--ok)' : 'var(--text)', fontSize: '1.05rem' }}>
          {fromDigit} → {toDigit}
        </strong>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Optimal Tour</span>
        <strong style={{ color: 'var(--text)', fontSize: '0.95rem' }}>
          {formatTourOrder(map, frame.tourOrder)}
        </strong>
      </div>
    </div>
  );
}

function DuctLegend() {
  return (
    <div className="chart-legend muted" aria-label="Air duct maze legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--text)' }} />
        Wall
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--accent)' }} />
        Robot &amp; Trail
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--ok)' }} />
        Visited POI
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--gold)' }} />
        Pending POI
      </span>
    </div>
  );
}

/** Shared interactive air duct maze and TSP tour visualizer for AoC 2016 Day 24. */
export function DuctSpelunkingVisualizer({ rawInput, solver }: DuctSpelunkingVisualizerProps) {
  const trace = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 90);

  if (!trace.ok || frames.length === 0) {
    const message = trace.ok ? 'No trace frames produced' : trace.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  return (
    <div className="stack">
      <DuctMetrics map={trace.map} frame={frame} />
      <DuctMazeCanvas map={trace.map} frame={frame} />
      <DuctLegend />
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
