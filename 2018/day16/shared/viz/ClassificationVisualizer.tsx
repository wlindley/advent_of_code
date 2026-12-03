import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  ChronalClassificationSolver,
  ClassificationInput,
  ClassificationTraceFrame,
  DEFAULT_MAX_TRACE_STEPS,
} from '../index';
import { OpcodeMatrixSvg } from './OpcodeMatrixSvg';

export interface ClassificationVisualizerProps {
  readonly rawInput: string;
  readonly solver: ChronalClassificationSolver;
}

type TraceResult =
  | { readonly ok: true; readonly input: ClassificationInput; readonly frames: readonly ClassificationTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceResult(rawInput: string, solver: ChronalClassificationSolver): TraceResult {
  try {
    const input = solver.parse(rawInput);
    const frames = solver.trace(input, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, input, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TelemetryStrip({
  frame,
  totalSamples,
  policyLabel,
}: {
  readonly frame: ClassificationTraceFrame;
  readonly totalSamples: number;
  readonly policyLabel: string;
}) {
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">{frame.stepLabel}</span>
      <span className="badge">
        Samples {frame.processedSamples}/{totalSamples}
      </span>
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        &gt;= 3 Matches: {frame.ambiguousCount}
      </span>
      <span className="badge" style={{ borderColor: 'var(--ok)', color: 'var(--ok)' }}>
        Resolved {frame.resolvedCount}/16
      </span>
      <span className={frame.targetAnswer === null ? 'badge' : 'badge status-solved'}>
        {frame.targetAnswer === null ? 'Answer: pending' : `Answer: ${frame.targetAnswer}`}
      </span>
    </div>
  );
}

function RegisterStrip({ frame }: { readonly frame: ClassificationTraceFrame }) {
  return (
    <div className="meta-row" aria-label="Wrist-device registers">
      <span className="muted" style={{ fontSize: '0.8rem' }}>
        Registers:
      </span>
      {frame.registers.map((value, idx) => (
        <span key={idx} className="badge" style={{ fontVariantNumeric: 'tabular-nums' }}>
          R{idx} = {value}
        </span>
      ))}
    </div>
  );
}

function MatrixLegend() {
  return (
    <div className="chart-legend muted" aria-label="Matrix legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--ok)' }} />
        Deduced Opcode
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--accent)' }} />
        Remaining Candidate
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--gold)' }} />
        Active Sample / Step
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--border)' }} />
        Eliminated
      </span>
    </div>
  );
}

/** Shared interactive classification & opcode-deduction visualizer for AoC 2018 Day 16 Parts 1 & 2. */
export function ClassificationVisualizer({ rawInput, solver }: ClassificationVisualizerProps) {
  const trace = useMemo(() => buildTraceResult(rawInput, solver), [rawInput, solver]);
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
      <TelemetryStrip frame={frame} totalSamples={trace.input.samples.length} policyLabel={solver.policyLabel} />
      <RegisterStrip frame={frame} />
      <OpcodeMatrixSvg frame={frame} />
      <MatrixLegend />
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
