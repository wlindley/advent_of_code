import { useMemo, type CSSProperties } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  ChronalChargeSolver,
  DEFAULT_MAX_TRACE_STEPS,
  FuelGrid,
  type ChargeTraceFrame,
  type FuelSquare,
} from '../index';
import { FuelGridCanvas } from './FuelGridCanvas';

export interface ChargeVisualizerProps {
  readonly rawInput: string;
  readonly solver: ChronalChargeSolver;
}

type TraceState =
  | { readonly ok: true; readonly grid: FuelGrid; readonly frames: readonly ChargeTraceFrame[] }
  | { readonly ok: false; readonly message: string };

const TABLE_STYLE: CSSProperties = {
  borderCollapse: 'collapse',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: '0.78rem',
  background: 'var(--surface)',
  color: 'var(--text)',
};

function buildTraceState(rawInput: string, solver: ChronalChargeSolver): TraceState {
  try {
    const grid = solver.parse(rawInput);
    const frames = solver.trace(grid, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, grid, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function formatSquare(sq: FuelSquare, mode: ChargeTraceFrame['mode']): string {
  return mode === 'fixed-3x3' ? `${sq.x},${sq.y}` : `${sq.x},${sq.y},${sq.size}`;
}

function TelemetryBadges({
  frame,
  serialNumber,
  policyLabel,
}: {
  readonly frame: ChargeTraceFrame;
  readonly serialNumber: number;
  readonly policyLabel: string;
}) {
  const isFinal = frame.stepIndex === frame.totalSteps - 1;
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">Serial {serialNumber}</span>
      <span className="badge">{frame.progressLabel}</span>
      <span className="badge" style={{ borderColor: 'var(--ok)', color: 'var(--ok)' }}>
        Scan: {formatSquare(frame.candidateSquare, frame.mode)} ({frame.candidateSquare.totalPower})
      </span>
      <span
        className={isFinal ? 'badge status-solved' : 'badge'}
        style={isFinal ? undefined : { borderColor: 'var(--gold)', color: 'var(--gold)' }}
      >
        Best: {formatSquare(frame.bestSoFar, frame.mode)} (power {frame.bestSoFar.totalPower})
      </span>
    </div>
  );
}

function cellStyle(inCore: boolean, val: number): CSSProperties {
  const color = val < 0 ? 'var(--err)' : val > 0 ? 'var(--accent)' : 'var(--muted)';
  return {
    width: '2.2rem',
    height: '1.85rem',
    textAlign: 'center',
    border: inCore ? '2px solid var(--gold)' : '1px solid var(--border)',
    background: inCore ? 'var(--bg)' : 'var(--surface)',
    fontWeight: inCore ? 700 : 400,
    color,
  };
}

function LocalNeighborhoodGrid({ grid, square }: { readonly grid: FuelGrid; readonly square: FuelSquare }) {
  if (square.size !== 3) return null;
  const x0 = Math.max(1, Math.min(grid.size - 4, square.x - 1));
  const y0 = Math.max(1, Math.min(grid.size - 4, square.y - 1));
  const offsets = [0, 1, 2, 3, 4];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
      <span className="eyebrow">5×5 Local Cell Powers Around Best 3×3</span>
      <table style={TABLE_STYLE}>
        <tbody>
          {offsets.map((dy) => (
            <tr key={y0 + dy}>
              {offsets.map((dx) => {
                const x = x0 + dx;
                const y = y0 + dy;
                const inCore = x >= square.x && x <= square.xEnd && y >= square.y && y <= square.yEnd;
                return <td key={x} style={cellStyle(inCore, grid.powerAt(x, y))}>{grid.powerAt(x, y)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PeakPowerCurve({ frame }: { readonly frame: ChargeTraceFrame }) {
  if (frame.mode !== 'any-size' || frame.peakPowerBySize.length < 2) return null;
  const vals = frame.peakPowerBySize;
  const minVal = Math.min(...vals);
  const span = Math.max(1, Math.max(...vals) - minVal);
  const w = 480;
  const h = 76;
  const denom = Math.max(1, frame.totalCount - 1);
  const pts = vals
    .map((v, i) => `${((i / denom) * (w - 16) + 8).toFixed(1)},${(h - 10 - ((v - minVal) / span) * (h - 20)).toFixed(1)}`)
    .join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="chart-svg" role="img" aria-label="Peak power by square size">
      <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={pts} />
    </svg>
  );
}

function GridLegend({ mode }: { readonly mode: ChargeTraceFrame['mode'] }) {
  return (
    <div className="chart-legend muted" aria-label="Fuel grid legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--err)' }} />
        Negative (-5..-1)
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--accent)' }} />
        Positive (+1..+4)
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch dashed" style={{ borderTopWidth: '3px', borderTopColor: 'var(--ok)' }} />
        {mode === 'fixed-3x3' ? 'Active Row Candidate' : 'Active Size Candidate'}
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '3px', borderTopColor: 'var(--gold)' }} />
        Best Square So Far
      </span>
    </div>
  );
}

/** Shared interactive Chronal Charge visualizer for AoC 2018 Day 11 Parts 1 & 2. */
export function ChargeVisualizer({ rawInput, solver }: ChargeVisualizerProps) {
  const trace = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 110);

  if (!trace.ok) {
    return <div className="stack"><p className="error-text">Unable to visualize input: {trace.message}</p></div>;
  }

  const frame = frames[playback.step]!;
  return (
    <div className="stack">
      <TelemetryBadges frame={frame} serialNumber={trace.grid.serialNumber} policyLabel={solver.policyLabel} />
      <FuelGridCanvas grid={trace.grid} frame={frame} />
      <GridLegend mode={frame.mode} />
      <LocalNeighborhoodGrid grid={trace.grid} square={frame.bestSoFar} />
      <PeakPowerCurve frame={frame} />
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
