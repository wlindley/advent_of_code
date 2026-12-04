import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  WeatherMachineSolver,
  type WeatherCodeTraceFrame,
} from '../index';
import { WeatherMachineCanvas } from './WeatherMachineCanvas';

export interface WeatherMachineVisualizerProps {
  readonly rawInput: string;
  readonly solver: WeatherMachineSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly WeatherCodeTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: WeatherMachineSolver): TraceState {
  try {
    const coord = solver.parse(rawInput);
    const frames = solver.trace(coord, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function KpiTile({ eyebrow, value, sub, color }: { readonly eyebrow: string; readonly value: string; readonly sub: string; readonly color: string }) {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{eyebrow}</span>
      <strong style={{ color, fontSize: '1.05rem' }}>{value}</strong>
      <span className="metric-sub">{sub}</span>
    </div>
  );
}

function SummaryStrip({ finalFrame }: { readonly finalFrame: WeatherCodeTraceFrame }) {
  const exp = (finalFrame.sequenceIndex - 1n).toString();
  return (
    <div className="metrics-grid" aria-label="Weather machine computation summary">
      <KpiTile eyebrow="Target Coordinate" value={`(${finalFrame.row}, ${finalFrame.col})`} sub="1-based (row, col)" color="var(--text)" />
      <KpiTile eyebrow="Cantor Diagonal" value={`d = ${finalFrame.diagonal.toString()}`} sub="d = row + col - 1" color="var(--accent)" />
      <KpiTile eyebrow="Sequence Index N" value={finalFrame.sequenceIndex.toString()} sub={`exp = ${exp} (${finalFrame.totalBits} bits)`} color="var(--ok)" />
      <KpiTile eyebrow="Final Code" value={finalFrame.currentCode.toString()} sub="mod 33554393" color="var(--gold)" />
    </div>
  );
}

/** Shared interactive Cantor-diagonal & binary-exponentiation visualizer for AoC 2015 Day 25. */
export function WeatherMachineVisualizer({ rawInput, solver }: WeatherMachineVisualizerProps) {
  const trace = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 260);

  if (!trace.ok || frames.length === 0) {
    const message = trace.ok ? 'No trace frames produced' : trace.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {message}</p>
      </div>
    );
  }

  const current = frames[playback.step]!;
  const finalFrame = frames[frames.length - 1]!;
  const stepBadge = current.bitIndex < 0 ? 'INIT' : `BIT ${current.bitIndex}`;

  return (
    <div className="stack">
      <SummaryStrip finalFrame={finalFrame} />
      <WeatherMachineCanvas frame={current} />
      <PlaybackControls
        step={playback.step}
        totalSteps={frames.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      <div className="meta-row">
        <span className="badge">{stepBadge}</span>
        <span className="muted">{current.note}</span>
      </div>
    </div>
  );
}
