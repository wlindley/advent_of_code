import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, JosephusSolver, type JosephusFrame } from '../index';
import { JosephusCircleCanvas } from './JosephusCircleCanvas';

export interface JosephusVisualizerProps {
  readonly rawInput: string;
  readonly solver: JosephusSolver;
  readonly title: string;
  readonly subtitle: string;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly JosephusFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: JosephusSolver): TraceResult {
  try {
    const parsed = solver.parse(rawInput);
    const frames = solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function JosephusMetrics({ frame }: { readonly frame: JosephusFrame }) {
  const modeLabel = frame.mode === 'simulation' ? 'Circle Sim' : 'Analytic Reduction';
  const focusChip = frame.winner !== null
    ? `Winner: Elf #${frame.winner.toLocaleString()}`
    : frame.formula !== null
      ? frame.formula
      : frame.stealerElf !== null && frame.victimElf !== null
        ? `Elf #${frame.stealerElf} -> Elf #${frame.victimElf}`
        : 'Ready';

  return (
    <div className="meta-row">
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        Elves: {frame.elfCount.toLocaleString()}
      </span>
      <span className="badge" style={{ borderColor: 'var(--ok)', color: 'var(--ok)' }}>
        Remaining: {frame.remainingCount.toLocaleString()}
      </span>
      <span className="badge">Mode: {modeLabel}</span>
      <span
        className={frame.winner !== null ? 'badge status-solved' : 'badge'}
        style={frame.winner !== null ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
      >
        {focusChip}
      </span>
    </div>
  );
}

/** Shared interactive Josephus circle visualizer for AoC 2016 Day 19. */
export function JosephusVisualizer({ rawInput, solver, title, subtitle }: JosephusVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 450);

  if (!trace.ok || frames.length === 0) {
    const message = trace.ok ? 'No trace frames produced' : trace.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;

  return (
    <div className="stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem' }}>
        <strong style={{ color: 'var(--text)' }}>{title}</strong>
        <span className="muted" style={{ fontSize: '0.82rem' }}>{subtitle}</span>
      </div>
      <JosephusMetrics frame={frame} />
      <JosephusCircleCanvas frame={frame} />
      <p className="muted" style={{ margin: 0, fontSize: '0.88rem' }}>{frame.note}</p>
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
