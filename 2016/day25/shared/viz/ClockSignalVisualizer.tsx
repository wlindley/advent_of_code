import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  ClockSignalSolver,
  DEFAULT_MAX_TRACE_FRAMES,
  type CandidateOutcomeReason,
  type ClockCandidateFrame,
} from '../index';
import { ClockOscilloscopeCanvas } from './ClockOscilloscopeCanvas';

export interface ClockSignalVisualizerProps {
  readonly rawInput: string;
  readonly solver: ClockSignalSolver;
}

type TraceState =
  | { readonly ok: true; readonly frames: readonly ClockCandidateFrame[] }
  | { readonly ok: false; readonly message: string };

const STATUS_META: Record<CandidateOutcomeReason, { readonly label: string; readonly color: string }> = {
  'cycle-proven': { label: 'Locked Clock', color: 'var(--ok)' },
  mismatch: { label: 'Bit Mismatch', color: 'var(--err)' },
  halted: { label: 'Program Halted', color: 'var(--warn)' },
  'step-limit': { label: 'Step Limit', color: 'var(--warn)' },
  'output-limit': { label: 'Output Limit', color: 'var(--warn)' },
};

function buildTraceState(rawInput: string, solver: ClockSignalSolver): TraceState {
  try {
    const program = solver.parse(rawInput);
    const frames = solver.trace(program, { maxSteps: DEFAULT_MAX_TRACE_FRAMES });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function CandidateMetrics({ frame }: { readonly frame: ClockCandidateFrame }) {
  const status = STATUS_META[frame.reason];
  const fourthLabel = frame.cyclePeriod !== null ? 'Proven Period' : 'Glitch Bit';
  const fourthValue =
    frame.cyclePeriod !== null
      ? `T = ${frame.cyclePeriod}`
      : frame.mismatchAt !== null
        ? `Bit #${frame.mismatchAt}`
        : '—';
  const fourthColor =
    frame.cyclePeriod !== null ? 'var(--ok)' : frame.mismatchAt !== null ? 'var(--err)' : 'var(--muted)';

  return (
    <div className="metrics-grid" aria-label="Clock signal candidate metrics">
      <div className="metric-tile">
        <span className="eyebrow">Candidate a</span>
        <strong style={{ color: frame.valid ? 'var(--ok)' : 'var(--gold)', fontSize: '1.05rem' }}>
          a = {frame.initialA}
        </strong>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Signal Status</span>
        <strong style={{ color: status.color, fontSize: '1.05rem' }}>{status.label}</strong>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Bits Emitted</span>
        <strong style={{ color: 'var(--text)', fontSize: '1.05rem' }}>{frame.outputs.length}</strong>
        <span className="metric-sub">{frame.stepsExecuted.toLocaleString()} VM steps</span>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">{fourthLabel}</span>
        <strong style={{ color: fourthColor, fontSize: '1.05rem' }}>{fourthValue}</strong>
        {frame.cycleStartIndex !== null && <span className="metric-sub">Cycle start #{frame.cycleStartIndex}</span>}
      </div>
    </div>
  );
}

function BitRibbon({ frame }: { readonly frame: ClockCandidateFrame }) {
  const shown = frame.outputs.slice(0, 32);
  const hiddenCount = frame.outputs.length - shown.length;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
      <span className="eyebrow" style={{ marginRight: '0.25rem' }}>
        Stream
      </span>
      {shown.map((bit, idx) => {
        const isGlitch = idx === frame.mismatchAt;
        const inCycle =
          frame.cycleStartIndex !== null &&
          frame.cyclePeriod !== null &&
          idx >= frame.cycleStartIndex &&
          idx < frame.cycleStartIndex + frame.cyclePeriod;
        const borderColor = isGlitch ? 'var(--err)' : inCycle ? 'var(--ok)' : 'var(--border)';
        const color = isGlitch ? 'var(--err)' : inCycle ? 'var(--ok)' : 'var(--text)';
        return (
          <code
            key={idx}
            style={{
              padding: '0.12rem 0.42rem',
              borderRadius: '5px',
              border: `1px solid ${borderColor}`,
              background: 'var(--surface)',
              color,
              fontWeight: isGlitch || inCycle ? 700 : 500,
              fontSize: '0.84rem',
            }}
          >
            {bit}
          </code>
        );
      })}
      {hiddenCount > 0 && <span className="muted">+{hiddenCount} more</span>}
    </div>
  );
}

/** Shared interactive Assembunny clock-signal search & oscilloscope visualizer for AoC 2016 Day 25. */
export function ClockSignalVisualizer({ rawInput, solver }: ClockSignalVisualizerProps) {
  const trace = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 110);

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
      <CandidateMetrics frame={frame} />
      <ClockOscilloscopeCanvas frame={frame} />
      <BitRibbon frame={frame} />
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
