import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  LumberSolver,
  type LumberTraceFrame,
} from '../index';
import { LumberCanvas } from './LumberCanvas';

export interface LumberVisualizerProps {
  readonly rawInput: string;
  readonly solver: LumberSolver;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly LumberTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: LumberSolver): TraceResult {
  try {
    const area = solver.parse(rawInput);
    const frames = solver.trace(area, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function ResourceCurve({ history, jumped }: { readonly history: readonly number[]; readonly jumped: boolean }) {
  const w = 460;
  const h = 86;
  const pad = 10;
  const minVal = Math.min(...history);
  const maxVal = Math.max(...history);
  const span = Math.max(1, maxVal - minVal);
  const points = history
    .map((val, idx) => {
      const x = history.length === 1 ? w / 2 : pad + (idx / (history.length - 1)) * (w - 2 * pad);
      const y = h - pad - ((val - minVal) / span) * (h - 2 * pad);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const lastX = history.length === 1 ? w / 2 : w - pad;
  const lastY = h - pad - ((history[history.length - 1]! - minVal) / span) * (h - 2 * pad);

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label="Resource value over time"
      style={{ maxWidth: `${w}px`, margin: '0 auto' }}
    >
      <line className="chart-grid" x1={pad} y1={pad} x2={w - pad} y2={pad} />
      <line className="chart-grid" x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} />
      <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={points} />
      <circle cx={lastX} cy={lastY} r="3.5" fill={jumped ? 'var(--gold)' : 'var(--ok)'} />
      <text className="chart-axis-text" x={pad + 2} y={pad + 10}>
        Max {maxVal}
      </text>
      <text className="chart-axis-text" x={pad + 2} y={h - pad - 3}>
        Min {minVal}
      </text>
    </svg>
  );
}

function LumberMetrics({ frame, solver }: { readonly frame: LumberTraceFrame; readonly solver: LumberSolver }) {
  const { area, minute, cycle, jumpedToTarget } = frame;
  const isFinal = minute === solver.targetMinutes;
  return (
    <div className="meta-row">
      <span className="badge">{solver.policyLabel}</span>
      <span className="badge">Minute {minute.toLocaleString()}</span>
      <span className="badge" style={{ borderColor: 'var(--ok)', color: 'var(--ok)' }}>
        Trees (|) {area.treeCount}
      </span>
      <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
        Lumber (#) {area.lumberyardCount}
      </span>
      {cycle !== null && (
        <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
          {jumpedToTarget
            ? `Cycle Lock (p=${cycle.period}) -> Jumped`
            : `Cycle Lock t=${cycle.startMinute}..${cycle.detectedAtMinute} (p=${cycle.period})`}
        </span>
      )}
      <span className={isFinal ? 'badge status-solved' : 'badge'}>
        {isFinal ? `Answer ${area.resourceValue}` : `Resource ${area.resourceValue}`}
      </span>
    </div>
  );
}

function LumberLegend() {
  return (
    <div className="chart-legend muted" aria-label="Lumber area legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--border)' }} />
        Open (.)
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--ok)' }} />
        Trees (|)
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--gold)' }} />
        Lumberyard (#)
      </span>
    </div>
  );
}

/** Shared interactive cellular-automaton visualizer for AoC 2018 Day 18 Parts 1 & 2. */
export function LumberVisualizer({ rawInput, solver }: LumberVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 140);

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
      <LumberMetrics frame={frame} solver={solver} />
      <LumberCanvas area={frame.area} />
      <ResourceCurve history={frame.resourceHistory} jumped={frame.jumpedToTarget} />
      <LumberLegend />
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
