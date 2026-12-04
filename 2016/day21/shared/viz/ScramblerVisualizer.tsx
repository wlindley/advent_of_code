import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  ScramblerSolver,
  type ScrambleOperation,
  type ScramblerFrame,
} from '../index';
import { PasswordTilesView } from './PasswordTilesView';

export interface ScramblerVisualizerProps {
  readonly rawInput: string;
  readonly solver: ScramblerSolver;
  readonly title: string;
  readonly subtitle: string;
}

type TraceResult =
  | {
      readonly ok: true;
      readonly frames: readonly ScramblerFrame[];
      readonly operations: readonly ScrambleOperation[];
    }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: ScramblerSolver): TraceResult {
  try {
    const parsed = solver.parse(rawInput);
    const frames = solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames, operations: parsed.operations };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function ScramblerMetrics({
  frame,
  solver,
}: {
  readonly frame: ScramblerFrame;
  readonly solver: ScramblerSolver;
}) {
  const isFinal = frame.stepIndex === frame.totalOperations;
  return (
    <div className="meta-row">
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        Direction: {solver.direction}
      </span>
      <span className="badge">
        Step: {frame.stepIndex} / {frame.totalOperations}
      </span>
      <span className="badge">Seed: {solver.seed}</span>
      <span
        className={isFinal ? 'badge status-solved' : 'badge'}
        style={{
          borderColor: isFinal ? 'var(--ok)' : 'var(--gold)',
          color: isFinal ? 'var(--ok)' : 'var(--gold)',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        }}
      >
        Password: {frame.after}
      </span>
    </div>
  );
}

function OperationHistory({
  operations,
  activeIndex,
}: {
  readonly operations: readonly ScrambleOperation[];
  readonly activeIndex: number | null;
}) {
  return (
    <div
      style={{
        maxHeight: '150px',
        overflowY: 'auto',
        border: '1px solid var(--border)',
        borderRadius: '8px',
        background: 'var(--surface)',
        padding: '0.4rem 0.65rem',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: '0.8rem',
      }}
    >
      {operations.map((op, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={`${idx}-${op.description}`}
            style={{
              padding: '0.15rem 0.35rem',
              borderRadius: '4px',
              borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
              background: isActive ? 'var(--bg)' : 'transparent',
              color: isActive ? 'var(--accent)' : 'var(--muted)',
              fontWeight: isActive ? 700 : 400,
            }}
          >
            {idx + 1}. {op.description}
          </div>
        );
      })}
    </div>
  );
}

/** Shared interactive scrambler/unscrambler visualizer for AoC 2016 Day 21. */
export function ScramblerVisualizer({ rawInput, solver, title, subtitle }: ScramblerVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 400);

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
      <ScramblerMetrics frame={frame} solver={solver} />
      <div
        style={{
          padding: '0.5rem 0.75rem',
          border: '1px solid var(--border)',
          borderRadius: '8px',
          background: 'var(--surface)',
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: '0.85rem',
        }}
      >
        <span style={{ color: 'var(--text)', fontWeight: 600 }}>{frame.operationText}</span>
        <span className="muted">
          {frame.before} &rarr; <strong style={{ color: 'var(--text)' }}>{frame.after}</strong>
        </span>
      </div>
      <PasswordTilesView frame={frame} />
      <PlaybackControls
        step={playback.step}
        totalSteps={frames.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      <OperationHistory operations={trace.operations} activeIndex={frame.operationIndex} />
    </div>
  );
}
