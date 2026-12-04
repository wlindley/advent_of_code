import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  YardLifeSolver,
  type CornerPolicy,
  type YardTraceStep,
} from '../index';
import { YardLifeCanvas } from './YardLifeCanvas';

export interface YardLifeVisualizerProps {
  readonly rawInput: string;
  readonly policy: CornerPolicy;
  readonly generations: number;
}

type TraceResult =
  | { readonly ok: true; readonly steps: readonly YardTraceStep[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, policy: CornerPolicy, generations: number): TraceResult {
  try {
    const solver = new YardLifeSolver(policy, generations);
    const steps = solver.trace(rawInput, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, steps };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function PopulationSparkline({
  steps,
  activeIndex,
}: {
  readonly steps: readonly YardTraceStep[];
  readonly activeIndex: number;
}) {
  const width = 440;
  const height = 76;
  const padX = 10;
  const padY = 10;
  const maxLit = steps.reduce((best, item) => Math.max(best, item.litCount), 1);
  const minLit = steps.reduce((best, item) => Math.min(best, item.litCount), maxLit);
  const span = Math.max(1, maxLit - minLit);
  const denom = Math.max(1, steps.length - 1);

  const points = steps
    .map((item, idx) => {
      const x = padX + (idx / denom) * (width - padX * 2);
      const y = height - padY - ((item.litCount - minLit) / span) * (height - padY * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const active = steps[activeIndex]!;
  const activeX = padX + (activeIndex / denom) * (width - padX * 2);
  const activeY = height - padY - ((active.litCount - minLit) / span) * (height - padY * 2);

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Lit count history from ${minLit} to ${maxLit}`}
      style={{ maxWidth: `${width}px` }}
    >
      <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={points} />
      <line className="chart-cursor" x1={activeX} y1={padY} x2={activeX} y2={height - padY} />
      <circle cx={activeX} cy={activeY} r="4" fill="var(--ok)" stroke="var(--surface)" strokeWidth="1.5" />
    </svg>
  );
}

/** Shared interactive yard-lights visualizer for AoC 2015 Day 18 Parts 1 & 2. */
export function YardLifeVisualizer({ rawInput, policy, generations }: YardLifeVisualizerProps) {
  const trace = useMemo(
    () => buildTrace(rawInput, policy, generations),
    [rawInput, policy, generations],
  );
  const steps = trace.ok ? trace.steps : [];
  const playback = usePlayback(steps.length, rawInput, 60);

  if (!trace.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {trace.message}</p>
      </div>
    );
  }

  const current = steps[playback.step]!;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{policy.label}</span>
        {current.totalGenerations + 1 > steps.length && (
          <span className="muted">
            Sampled {steps.length} of {(current.totalGenerations + 1).toLocaleString()} states
          </span>
        )}
      </div>

      <div className="metrics-grid">
        <div className="metric-tile">
          <span className="eyebrow">Generation</span>
          <strong>{current.generation} / {current.totalGenerations}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Lights On</span>
          <strong style={{ color: 'var(--ok)' }}>{current.litCount.toLocaleString()}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Grid Size</span>
          <strong>{current.width} × {current.height}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Births / Deaths</span>
          <span>
            <strong style={{ color: 'var(--ok)' }}>+{current.births}</strong>{' '}
            <span className="muted">/</span>{' '}
            <strong style={{ color: 'var(--gold)' }}>-{current.deaths}</strong>
          </span>
        </div>
      </div>

      <YardLifeCanvas step={current} cornersStuckOn={policy.cornersStuckOn} />

      <div className="chart-legend">
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderTopWidth: '8px', borderColor: 'var(--ok)' }} />
          Light On
        </span>
        {policy.cornersStuckOn && (
          <span className="chart-legend-item">
            <span className="legend-swatch" style={{ borderTopWidth: '8px', borderColor: 'var(--gold)' }} />
            Stuck Corner
          </span>
        )}
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderTopWidth: '8px', borderColor: 'var(--border)' }} />
          Light Off
        </span>
      </div>

      <PopulationSparkline steps={steps} activeIndex={playback.step} />

      <PlaybackControls
        step={playback.step}
        totalSteps={steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
    </div>
  );
}
