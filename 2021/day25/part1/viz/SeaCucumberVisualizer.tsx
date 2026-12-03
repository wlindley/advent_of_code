import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  traceSeafloorSimulation,
  type SeafloorTraceFrame,
} from '../../shared';
import { solver } from '../domain';
import { SeafloorCanvas } from './SeafloorCanvas';

type TraceModel =
  | { readonly ok: true; readonly frames: readonly SeafloorTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceModel(rawInput: string): TraceModel {
  try {
    const parsed = solver.parse(rawInput);
    const frames = traceSeafloorSimulation(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function statusLabel(frame: SeafloorTraceFrame): { readonly text: string; readonly color: string } {
  if (frame.step === frame.deadlockStep) {
    return { text: `Deadlock at step ${frame.deadlockStep}`, color: 'var(--gold)' };
  }
  if (frame.step === 0) {
    return { text: 'Initial state', color: 'var(--muted)' };
  }
  return { text: 'Herds migrating', color: 'var(--accent)' };
}

function SeafloorTelemetry({ frame }: { readonly frame: SeafloorTraceFrame }) {
  const eastBlocked = frame.map.eastCount - frame.eastMoved;
  const southBlocked = frame.map.southCount - frame.southMoved;
  const status = statusLabel(frame);

  return (
    <div className="meta-row" aria-label="Seafloor simulation telemetry">
      <span className="badge">
        Step {frame.step} / {frame.deadlockStep}
      </span>
      <span className="badge">
        Grid {frame.map.height} × {frame.map.width}
      </span>
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        East (&gt;): {frame.eastMoved} moved · {eastBlocked} blocked
      </span>
      <span className="badge" style={{ borderColor: 'var(--ok)', color: 'var(--ok)' }}>
        South (v): {frame.southMoved} moved · {southBlocked} blocked
      </span>
      <span className="badge" style={{ borderColor: status.color, color: status.color }}>
        {status.text}
      </span>
    </div>
  );
}

/** Interactive step-by-step visualizer for AoC 2021 Day 25 Part 1. */
export function SeaCucumberVisualizer({ rawInput }: { readonly rawInput: string }) {
  const model = useMemo(() => buildTraceModel(rawInput), [rawInput]);
  const frames = model.ok ? model.frames : [];
  const playback = usePlayback(frames.length, rawInput, 160);
  const frame = frames[playback.step] ?? null;

  if (!model.ok || frame === null) {
    return (
      <div className="stack">
        <p className="error-text" role="alert">
          Unable to visualize seafloor: {model.ok ? 'No trace frames generated' : model.message}
        </p>
      </div>
    );
  }

  const isDeadlock = frame.step === frame.deadlockStep;
  return (
    <div className="stack">
      <SeafloorTelemetry frame={frame} />
      <PlaybackControls
        step={playback.step}
        totalSteps={frames.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      <figure className="chart-card">
        <SeafloorCanvas map={frame.map} isDeadlock={isDeadlock} />
        <figcaption className="chart-caption muted">
          Blue chevrons (&gt;) advance east first, then green chevrons (v) advance south on the torus.
          {isDeadlock ? ' Gold border marks the deadlock step.' : ''}
        </figcaption>
      </figure>
    </div>
  );
}
