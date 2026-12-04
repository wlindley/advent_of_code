import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, NiceStringsSolver, type NiceStringFrame } from '../index';
import { StringInspectionView } from './StringInspectionView';

export interface NiceStringsVisualizerProps {
  readonly rawInput: string;
  readonly solver: NiceStringsSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly NiceStringFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: NiceStringsSolver): TraceState {
  try {
    const parsed = solver.parse(rawInput);
    const frames = solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive string-rule classification visualizer for AoC 2015 Day 5. */
export function NiceStringsVisualizer({ rawInput, solver }: NiceStringsVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 200);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const verdictColor = frame.evaluation.nice ? 'var(--ok)' : 'var(--err)';

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{solver.policy.label}</span>
        <span className="badge">Sampled Frames: {frames.length}</span>
        <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
          Total Strings: {frame.totalLines}
        </span>
      </div>

      <div className="metrics-grid">
        <div className="metric-tile">
          <span className="eyebrow">Line Index</span>
          <strong>
            {frame.lineIndex + 1} / {frame.totalLines}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Verdict</span>
          <strong style={{ color: verdictColor }}>{frame.evaluation.nice ? 'Nice' : 'Naughty'}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Nice Count</span>
          <strong style={{ color: 'var(--ok)' }}>{frame.niceCount}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Naughty Count</span>
          <strong style={{ color: 'var(--err)' }}>{frame.naughtyCount}</strong>
        </div>
      </div>

      <StringInspectionView evaluation={frame.evaluation} />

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
