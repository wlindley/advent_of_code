import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  LightGridSolver,
  type LightAction,
  type LightGridFrame,
  type LightInstruction,
} from '../index';
import { LightGridCanvas } from './LightGridCanvas';

export interface LightGridVisualizerProps {
  readonly rawInput: string;
  readonly solver: LightGridSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly LightGridFrame[] }
  | { readonly ok: false; readonly message: string };

const ACTION_LABELS: Readonly<Record<LightAction, string>> = {
  on: 'Turn On',
  off: 'Turn Off',
  toggle: 'Toggle',
};

function buildTraceState(rawInput: string, solver: LightGridSolver): TraceState {
  try {
    const parsed = solver.parse(rawInput);
    const frames = solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function formatActionLabel(inst: LightInstruction | null): string {
  return inst === null ? 'Initial Blank' : ACTION_LABELS[inst.action];
}

/** Shared interactive 1000x1000 light-grid heatmap visualizer for AoC 2015 Day 6. */
export function LightGridVisualizer({ rawInput, solver }: LightGridVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const scaleMax = useMemo(
    () => frames.reduce((best, item) => Math.max(best, item.maxCellValue), 1),
    [frames],
  );
  const playback = usePlayback(frames.length, rawInput, 120);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const completed = frame.instructionIndex === null ? 0 : frame.instructionIndex + 1;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{solver.policy.label}</span>
        <span className="badge">
          {frame.currentInstruction === null ? 'Initial blank grid' : frame.currentInstruction.text}
        </span>
        {frame.totalInstructions + 1 > frames.length && (
          <span className="muted">
            Sampled {frames.length} of {(frame.totalInstructions + 1).toLocaleString()} states
          </span>
        )}
      </div>

      <div className="metrics-grid">
        <div className="metric-tile">
          <span className="eyebrow">Instructions</span>
          <strong>{completed.toLocaleString()} / {frame.totalInstructions.toLocaleString()}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">{solver.policy.metricLabel}</span>
          <strong style={{ color: 'var(--ok)' }}>{frame.totalValue.toLocaleString()}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Max Cell</span>
          <strong style={{ color: 'var(--gold)' }}>{frame.maxCellValue.toLocaleString()}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Active Command</span>
          <strong>{formatActionLabel(frame.currentInstruction)}</strong>
        </div>
      </div>

      <LightGridCanvas frame={frame} scaleMax={scaleMax} />

      <div className="chart-legend">
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderTopWidth: '8px', borderColor: 'var(--warn)' }} />
          Light Intensity
        </span>
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderTopWidth: '8px', borderColor: 'var(--ok)' }} />
          Turn On
        </span>
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderTopWidth: '8px', borderColor: 'var(--err)' }} />
          Turn Off
        </span>
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderTopWidth: '8px', borderColor: 'var(--gold)' }} />
          Toggle (dashed)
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
