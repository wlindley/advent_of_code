import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, DeliverySolver, type DeliveryFrame, type MoveChar } from '../index';
import { DeliveryGridCanvas } from './DeliveryGridCanvas';

export interface DeliveryVisualizerProps {
  readonly rawInput: string;
  readonly solver: DeliverySolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly DeliveryFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: DeliverySolver): TraceState {
  try {
    const parsed = solver.parse(rawInput);
    const frames = solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function courierTag(index: number, count: number): string {
  if (count <= 2) return index === 0 ? 'Santa' : 'Robo-Santa';
  return `Courier ${index + 1}`;
}

function formatStepLabel(frame: DeliveryFrame, courierCount: number): string {
  if (frame.lastMove === null || frame.activeCourier === null) return 'Start at (0, 0)';
  const dirs: Record<MoveChar, string> = { '^': 'North', v: 'South', '<': 'West', '>': 'East' };
  return `${courierTag(frame.activeCourier, courierCount)}: "${frame.lastMove}" (${dirs[frame.lastMove]})`;
}

function formatCoords(frame: DeliveryFrame): string {
  return frame.courierPositions
    .map((p, idx) => `${frame.courierPositions.length > 1 ? `C${idx + 1} ` : ''}(${p.x}, ${p.y})`)
    .join(' · ');
}

/** Shared interactive 2D house-delivery visualizer for AoC 2015 Day 3. */
export function DeliveryVisualizer({ rawInput, solver }: DeliveryVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 90);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const multi = solver.courierCount > 1;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{multi ? `${solver.courierCount} Couriers` : '1 Courier (Santa)'}</span>
        <span className="badge">{formatStepLabel(frame, solver.courierCount)}</span>
        {frame.totalMoves + 1 > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {(frame.totalMoves + 1).toLocaleString()} states
          </span>
        )}
      </div>

      <div className="metrics-grid">
        <div className="metric-tile">
          <span className="eyebrow">Step / Moves</span>
          <strong>{frame.moveIndex.toLocaleString()} / {frame.totalMoves.toLocaleString()}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Unique Houses</span>
          <strong style={{ color: 'var(--ok)' }}>{frame.uniqueHouseCount.toLocaleString()}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Total Presents</span>
          <strong>{frame.totalPresents.toLocaleString()}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Courier Coords</span>
          <strong>{formatCoords(frame)}</strong>
        </div>
      </div>

      <DeliveryGridCanvas frame={frame} />

      <div className="chart-legend">
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderTopWidth: '8px', borderColor: 'var(--err)' }} />
          Santa
        </span>
        {multi && (
          <>
            <span className="chart-legend-item">
              <span className="legend-swatch" style={{ borderTopWidth: '8px', borderColor: 'var(--ok)' }} />
              Robo-Santa
            </span>
            <span className="chart-legend-item">
              <span className="legend-swatch" style={{ borderTopWidth: '8px', borderColor: 'var(--gold)' }} />
              Shared House
            </span>
          </>
        )}
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderTopWidth: '8px', borderColor: 'var(--accent)' }} />
          Origin (0, 0)
        </span>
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
