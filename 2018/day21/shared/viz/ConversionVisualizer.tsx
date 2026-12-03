import { useMemo } from 'react';
import type { IpProgram } from '../../../shared/wristDevice';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { ChronalConversionSolver, DEFAULT_MAX_TRACE_STEPS, type ConversionTraceFrame } from '../index';
import { OrbitChartSvg } from './OrbitChartSvg';

export interface ConversionVisualizerProps {
  readonly rawInput: string;
  readonly solver: ChronalConversionSolver;
}

type TraceResult =
  | { readonly ok: true; readonly program: IpProgram; readonly frames: readonly ConversionTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: ChronalConversionSolver): TraceResult {
  try {
    const program = solver.parse(rawInput);
    const frames = solver.trace(program, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, program, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TelemetryBadges({ frame, policyLabel }: { readonly frame: ConversionTraceFrame; readonly policyLabel: string }) {
  const answer = frame.mode === 'fewest-steps' ? frame.firstValue : frame.lastUniqueValue;
  const isComplete = frame.mode === 'fewest-steps' ? frame.firstValue !== null : frame.repeatValue !== null;
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">VM Steps {frame.vmSteps.toLocaleString()}</span>
      <span className="badge">IP {frame.ip}</span>
      {frame.mode === 'most-steps' && (
        <span className="badge">Unique {frame.candidatesCount.toLocaleString()}</span>
      )}
      {frame.activeCandidate !== null && (
        <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
          Candidate {frame.activeCandidate.toLocaleString()}
        </span>
      )}
      {answer !== null && (
        <span
          className={isComplete ? 'badge status-solved' : 'badge'}
          style={isComplete ? undefined : { borderColor: 'var(--gold)', color: 'var(--gold)' }}
        >
          {isComplete ? `Answer R0 = ${answer.toLocaleString()}` : `Last Unique = ${answer.toLocaleString()}`}
        </span>
      )}
    </div>
  );
}

const FEWEST_LEGEND = [
  ['var(--gold)', 'IP Register / Halt Check (◆)'],
  ['var(--accent)', 'Executed (») / Compare Register'],
  ['var(--ok)', 'Next IP (→) / First Halt Value'],
] as const;

const MOST_LEGEND = [
  ['var(--accent)', 'First Halt Candidate'],
  ['var(--gold)', 'Last Unique Candidate'],
  ['var(--err)', 'Cycle Closure Repeat'],
] as const;

function ConversionLegend({ mode }: { readonly mode: ConversionTraceFrame['mode'] }) {
  const items = mode === 'fewest-steps' ? FEWEST_LEGEND : MOST_LEGEND;
  return (
    <div className="chart-legend muted" aria-label="Chronal conversion legend">
      {items.map(([color, label]) => (
        <span key={label} className="chart-legend-item">
          <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: color }} />
          {label}
        </span>
      ))}
    </div>
  );
}

/** Shared interactive visualizer for AoC 2018 Day 21 Parts 1 and 2. */
export function ConversionVisualizer({ rawInput, solver }: ConversionVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 220);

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
      <TelemetryBadges frame={frame} policyLabel={solver.policyLabel} />
      <OrbitChartSvg program={trace.program} frames={frames} step={playback.step} />
      <ConversionLegend mode={frame.mode} />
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
