import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  FacilityMap,
  RegularMapSolver,
  type FacilityTraceFrame,
} from '../index';
import { FacilityCanvas } from './FacilityCanvas';

export interface FacilityVisualizerProps {
  readonly rawInput: string;
  readonly solver: RegularMapSolver;
}

type TraceResult =
  | { readonly ok: true; readonly map: FacilityMap; readonly frames: readonly FacilityTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: RegularMapSolver): TraceResult {
  try {
    const map = solver.parse(rawInput);
    const frames = solver.trace(map, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, map, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function FacilityMetrics({
  map,
  frame,
  solver,
}: {
  readonly map: FacilityMap;
  readonly frame: FacilityTraceFrame;
  readonly solver: RegularMapSolver;
}) {
  const isFinal = frame.waveDist === frame.maxDistance;
  const answerValue = frame.mode === 'furthest-room' ? frame.maxDistance : frame.distantRoomsCount;
  return (
    <div className="meta-row">
      <span className="badge">{solver.policyLabel}</span>
      <span className="badge">Grid {map.width}x{map.height}</span>
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        Wave {frame.waveDist} / {frame.maxDistance}
      </span>
      <span className="badge">
        Rooms {frame.reachedRooms} / {map.roomCount}
      </span>
      <span
        className={isFinal ? 'badge status-solved' : 'badge'}
        style={isFinal ? undefined : { borderColor: 'var(--gold)', color: 'var(--gold)' }}
      >
        {frame.mode === 'furthest-room'
          ? isFinal
            ? `Answer ${answerValue}`
            : `Max Dist ${frame.waveDist}`
          : `${isFinal ? 'Answer' : '>=1000'} ${frame.distantRoomsCount}`}
      </span>
    </div>
  );
}

function FacilityLegend({ mode }: { readonly mode: FacilityTraceFrame['mode'] }) {
  return (
    <div className="chart-legend muted" aria-label="Facility map legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--ok)' }} />
        Origin (0,0)
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--accent)' }} />
        BFS Wave
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--gold)' }} />
        {mode === 'furthest-room' ? 'Furthest Room' : 'Distance >= 1000'}
      </span>
    </div>
  );
}

/** Shared interactive BFS-wave facility visualizer for AoC 2018 Day 20 Parts 1 & 2. */
export function FacilityVisualizer({ rawInput, solver }: FacilityVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 120);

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
      <FacilityMetrics map={trace.map} frame={frame} solver={solver} />
      <FacilityCanvas map={trace.map} frame={frame} />
      <FacilityLegend mode={frame.mode} />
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
