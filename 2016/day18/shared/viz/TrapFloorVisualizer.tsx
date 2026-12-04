import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  TrapFloorSolver,
  type TrapFloorFrame,
} from '../index';
import { TrapFloorCanvas } from './TrapFloorCanvas';

export interface TrapFloorVisualizerProps {
  readonly input: string;
  readonly solver: TrapFloorSolver;
  readonly title: string;
  readonly subtitle: string;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly TrapFloorFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: TrapFloorSolver): TraceResult {
  try {
    const parsed = solver.parse(rawInput);
    const frames = solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function FloorMetrics({ frame }: { readonly frame: TrapFloorFrame }) {
  const totalSeen = frame.cumulativeSafeCount + frame.cumulativeTrapCount;
  const trapPct = totalSeen > 0 ? ((frame.cumulativeTrapCount / totalSeen) * 100).toFixed(1) : '0.0';
  const isComplete = frame.rowIndex + 1 === frame.totalRows;

  return (
    <div className="meta-row">
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        Row {(frame.rowIndex + 1).toLocaleString()} / {frame.totalRows.toLocaleString()}
      </span>
      <span className="badge">
        Row: {frame.rowSafeCount} safe · {frame.rowTrapCount} traps
      </span>
      <span className={isComplete ? 'badge status-solved' : 'badge'} style={isComplete ? undefined : { borderColor: 'var(--ok)', color: 'var(--ok)' }}>
        Total Safe: {frame.cumulativeSafeCount.toLocaleString()}
      </span>
      <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
        Trap Ratio: {trapPct}%
      </span>
    </div>
  );
}

function Rule90Legend() {
  return (
    <div className="meta-row" style={{ justifyContent: 'space-between', fontSize: '0.82rem' }}>
      <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text)' }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--ok)', opacity: 0.35, border: '1px solid var(--ok)' }} />
          <code>.</code> Safe
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text)' }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--err)' }} />
          <code>^</code> Trap
        </span>
      </div>
      <span className="muted">
        Rule 90: <code>next = left !== right</code> (<code>^^.</code>, <code>.^^</code>, <code>^..</code>, <code>..^</code>)
      </span>
    </div>
  );
}

/** Shared interactive Rule 90 trap-floor visualizer for AoC 2016 Day 18. */
export function TrapFloorVisualizer({ input, solver, title, subtitle }: TrapFloorVisualizerProps) {
  const trace = useMemo(() => buildTrace(input, solver), [input, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, input, 80);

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
      <FloorMetrics frame={frame} />
      <TrapFloorCanvas frame={frame} />
      <Rule90Legend />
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
