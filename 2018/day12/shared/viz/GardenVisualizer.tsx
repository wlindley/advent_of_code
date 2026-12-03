import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  SubterraneanSolver,
  TunnelConfig,
  type GardenTraceFrame,
} from '../index';
import { GardenSpaceTimeSvg } from './GardenSpaceTimeSvg';

export interface GardenVisualizerProps {
  readonly rawInput: string;
  readonly solver: SubterraneanSolver;
}

type TraceResult =
  | { readonly ok: true; readonly config: TunnelConfig; readonly frames: readonly GardenTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceResult(rawInput: string, solver: SubterraneanSolver): TraceResult {
  try {
    const config = solver.parse(rawInput);
    const frames = solver.trace(config, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, config, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function GardenMetrics({
  frame,
  config,
  policyLabel,
}: {
  readonly frame: GardenTraceFrame;
  readonly config: TunnelConfig;
  readonly policyLabel: string;
}) {
  const isFinal = frame.stepIndex === frame.totalSteps - 1;
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">{config.activeRuleCount} / 32 active rules</span>
      <span className="badge">Gen {frame.state.generation.toString()}</span>
      <span className="badge">{frame.state.plantCount} plants</span>
      <span className="badge">Origin {frame.state.origin.toString()}</span>
      <span className={isFinal ? 'badge status-solved' : 'badge'}>
        Pot sum {frame.state.potSum.toString()}
      </span>
    </div>
  );
}

function GardenLegend() {
  return (
    <div className="chart-legend muted" aria-label="Space-time diagram legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--ok)' }} />
        Prior generations
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--accent)' }} />
        Active generation
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch dashed" style={{ borderTopWidth: '2px', borderTopColor: 'var(--gold)' }} />
        Pot 0 reference / cycle jump
      </span>
    </div>
  );
}

/** Shared interactive space-time visualizer for AoC 2018 Day 12 Parts 1 & 2. */
export function GardenVisualizer({ rawInput, solver }: GardenVisualizerProps) {
  const trace = useMemo(() => buildTraceResult(rawInput, solver), [rawInput, solver]);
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
      <GardenMetrics frame={frame} config={trace.config} policyLabel={solver.policyLabel} />
      <GardenSpaceTimeSvg frame={frame} />
      <GardenLegend />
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
