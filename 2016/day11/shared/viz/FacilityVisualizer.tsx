import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, RtgFacilitySolver, type FacilityTraceFrame } from '../index';
import { ShaftView } from './ShaftView';

export interface FacilityVisualizerProps {
  readonly rawInput: string;
  readonly solver: RtgFacilitySolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly FacilityTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: RtgFacilitySolver): TraceState {
  try {
    const spec = solver.parse(rawInput);
    const frames = solver.trace(spec, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive RTG containment shaft visualizer for AoC 2016 Day 11. */
export function FacilityVisualizer({ rawInput, solver }: FacilityVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 220);

  if (!traceState.ok || frames.length === 0) {
    const msg = traceState.ok ? 'No trace frames produced' : traceState.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {msg}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const pairs = frame.totalItems >> 1;

  return (
    <div className="stack">
      <div className="metrics-grid" aria-label="Facility metrics">
        <div className="metric-tile">
          <span className="eyebrow">Min Steps</span>
          <strong style={{ color: 'var(--accent)', fontSize: '1.05rem' }}>{frame.totalSteps}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Pairs</span>
          <strong style={{ color: 'var(--text)', fontSize: '1.05rem' }}>{pairs}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Canonical States</span>
          <strong style={{ color: 'var(--text)', fontSize: '1.05rem' }}>
            {frame.visitedCanonicalStates.toLocaleString()}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Floor 4 Progress</span>
          <strong style={{ color: frame.floor4ItemCount === frame.totalItems ? 'var(--ok)' : 'var(--gold)', fontSize: '1.05rem' }}>
            {frame.floor4ItemCount} / {frame.totalItems}
          </strong>
        </div>
      </div>

      <ShaftView frame={frame} />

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
