import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  ModeMazeSolver,
  TOOL_CLIMBING,
  TOOL_TORCH,
  type CaveSpec,
  type MazeTraceFrame,
} from '../index';
import { ModeMazeCanvas } from './ModeMazeCanvas';

export interface ModeMazeVisualizerProps {
  readonly rawInput: string;
  readonly solver: ModeMazeSolver;
}

type TraceResult =
  | { readonly ok: true; readonly spec: CaveSpec; readonly frames: readonly MazeTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: ModeMazeSolver): TraceResult {
  try {
    const spec = solver.parse(rawInput);
    const frames = solver.trace(spec, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, spec, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function toolLabel(tool: number): string {
  if (tool === TOOL_TORCH) return 'Torch';
  return tool === TOOL_CLIMBING ? 'Climbing Gear' : 'Neither';
}

function MazeMetrics({
  spec,
  frame,
  solver,
}: {
  readonly spec: CaveSpec;
  readonly frame: MazeTraceFrame;
  readonly solver: ModeMazeSolver;
}) {
  const isFinal = frame.stepIndex === frame.totalSteps - 1;
  return (
    <div className="meta-row">
      <span className="badge">{solver.policyLabel}</span>
      <span className="badge">Depth {spec.depth}</span>
      <span className="badge">
        Target ({spec.targetX}, {spec.targetY})
      </span>
      {frame.mode === 'risk-level' ? (
        <span className={isFinal ? 'badge status-solved' : 'badge'}>
          {isFinal ? `Risk ${frame.runningRisk}` : `Row ${frame.scanRow}/${spec.targetY} · Risk ${frame.runningRisk}`}
        </span>
      ) : (
        <span className={isFinal ? 'badge status-solved' : 'badge'}>
          {isFinal
            ? `Rescue ${frame.activeStep!.minutes} min`
            : `${frame.activeStep!.minutes} min · (${frame.activeStep!.x}, ${frame.activeStep!.y}) · ${toolLabel(frame.activeStep!.tool)}`}
        </span>
      )}
    </div>
  );
}

function LegendItem({ color, label }: { readonly color: string; readonly label: string }) {
  return (
    <span className="chart-legend-item">
      <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: color }} />
      {label}
    </span>
  );
}

function MazeLegend({ mode }: { readonly mode: MazeTraceFrame['mode'] }) {
  return (
    <div className="chart-legend muted" aria-label="Cave legend">
      <LegendItem color="var(--muted)" label="Rocky" />
      <LegendItem color="var(--accent)" label={mode === 'fastest-rescue' ? 'Wet / Climbing' : 'Wet'} />
      <LegendItem color="var(--gold)" label={mode === 'fastest-rescue' ? 'Narrow / Torch' : 'Narrow'} />
      <LegendItem color="var(--ok)" label={mode === 'fastest-rescue' ? 'Mouth / Neither' : 'Mouth (0,0)'} />
    </div>
  );
}

/** Interactive Cave terrain and rescue path visualizer for AoC 2018 Day 22. */
export function ModeMazeVisualizer({ rawInput, solver }: ModeMazeVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 90);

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
      <MazeMetrics spec={trace.spec} frame={frame} solver={solver} />
      <ModeMazeCanvas frame={frame} />
      <MazeLegend mode={frame.mode} />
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
