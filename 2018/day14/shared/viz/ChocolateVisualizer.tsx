import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  ChocolateChartsSolver,
  DEFAULT_MAX_TRACE_STEPS,
  RecipeSpec,
  type RecipeTraceFrame,
} from '../index';
import { ChocolateTapeSvg } from './ChocolateTapeSvg';

export interface ChocolateVisualizerProps {
  readonly rawInput: string;
  readonly solver: ChocolateChartsSolver;
}

type TraceState =
  | { readonly ok: true; readonly spec: RecipeSpec; readonly frames: readonly RecipeTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: ChocolateChartsSolver): TraceState {
  try {
    const spec = solver.parse(rawInput);
    const frames = solver.trace(spec, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, spec, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function ChocolateMetrics({
  frame,
  spec,
  policyLabel,
}: {
  readonly frame: RecipeTraceFrame;
  readonly spec: RecipeSpec;
  readonly policyLabel: string;
}) {
  const answerText = frame.answerSoFar === null ? 'Pending' : frame.answerSoFar;
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">Target {spec.digitsText}</span>
      <span className="badge">Round {frame.round.toLocaleString()}</span>
      <span className="badge">Recipes {frame.recipeCount.toLocaleString()}</span>
      <span className="badge">Elf 1 @ #{frame.elf1.toLocaleString()}</span>
      <span className="badge">Elf 2 @ #{frame.elf2.toLocaleString()}</span>
      <span className={frame.answerSoFar === null ? 'badge' : 'badge status-solved'}>
        Answer {answerText}
      </span>
    </div>
  );
}

function ChocolateLegend() {
  return (
    <div className="chart-legend muted" aria-label="Scoreboard legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--accent)' }} />
        Elf 1 (E1)
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--ok)' }} />
        Elf 2 [E2]
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--gold)' }} />
        Target / Answer Span
      </span>
    </div>
  );
}

/** Shared interactive scoreboard visualizer for AoC 2018 Day 14 Parts 1 & 2. */
export function ChocolateVisualizer({ rawInput, solver }: ChocolateVisualizerProps) {
  const trace = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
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
      <ChocolateMetrics frame={frame} spec={trace.spec} policyLabel={solver.policyLabel} />
      <ChocolateTapeSvg frame={frame} targetText={trace.spec.digitsText} />
      <ChocolateLegend />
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
