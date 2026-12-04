import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  LogicCircuit,
  type CircuitRunPolicy,
  type CircuitTrace,
} from '../index';
import { CircuitCanvas } from './CircuitCanvas';

export interface CircuitVisualizerProps {
  readonly input: string;
  readonly policy: CircuitRunPolicy;
  readonly targetWire: string;
}

type TraceResult =
  | { readonly ok: true; readonly trace: CircuitTrace }
  | { readonly ok: false; readonly message: string };

function buildTraceResult(
  input: string,
  policy: CircuitRunPolicy,
  targetWire: string,
): TraceResult {
  try {
    const circuit = LogicCircuit.parse(input);
    const trace = policy.trace(circuit, targetWire, DEFAULT_MAX_TRACE_STEPS);
    return { ok: true, trace };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function formatBits(value: number): string {
  return value.toString(2).padStart(16, '0');
}

/** Shared interactive logic-circuit visualizer for AoC 2015 Day 7. */
export function CircuitVisualizer({ input, policy, targetWire }: CircuitVisualizerProps) {
  const result = useMemo(
    () => buildTraceResult(input, policy, targetWire),
    [input, policy, targetWire],
  );
  const steps = result.ok ? result.trace.steps : [];
  const playback = usePlayback(steps.length, input, 45);

  if (!result.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize circuit: {result.message}</p>
      </div>
    );
  }

  const { trace } = result;
  const activeStep = trace.steps[playback.step]!;
  const recentSteps = trace.steps.slice(Math.max(0, playback.step - 4), playback.step + 1);

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{policy.label}</span>
        <span className="badge">
          {activeStep.kind}: {activeStep.expression}
        </span>
        {trace.totalWires > trace.steps.length && (
          <span className="muted">
            Sampled {trace.steps.length} of {trace.totalWires} wires
          </span>
        )}
      </div>

      <div className="metrics-grid">
        <div className="metric-tile">
          <span className="eyebrow">Target ({trace.targetWire})</span>
          <strong style={{ color: 'var(--ok)' }}>{trace.finalValue}</strong>
          <span className="metric-sub">0b{formatBits(trace.finalValue)}</span>
        </div>
        {trace.pass1Value !== null && (
          <div className="metric-tile">
            <span className="eyebrow">Pass 1 → {trace.overrideWire}</span>
            <strong style={{ color: 'var(--gold)' }}>{trace.pass1Value}</strong>
            <span className="metric-sub">0b{formatBits(trace.pass1Value)}</span>
          </div>
        )}
        <div className="metric-tile">
          <span className="eyebrow">Active Wire ({activeStep.wire})</span>
          <strong style={{ color: 'var(--accent)' }}>{activeStep.value}</strong>
          <span className="metric-sub">0b{formatBits(activeStep.value)}</span>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Resolved Wires</span>
          <strong>{activeStep.resolvedCount} / {trace.totalWires}</strong>
          <span className="metric-sub">Gate #{activeStep.gateIndex + 1}</span>
        </div>
      </div>

      <CircuitCanvas trace={trace} activeStep={activeStep} />

      <div
        style={{
          border: '1px solid var(--border)',
          borderRadius: '8px',
          background: 'var(--surface)',
          padding: '0.6rem 0.75rem',
        }}
      >
        <span className="eyebrow" style={{ marginBottom: '0.35rem' }}>Recent Evaluated Gates</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.82rem' }}>
          {recentSteps.map((step) => (
            <div
              key={step.gateIndex}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '0.75rem',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                color: step.stepIndex === activeStep.stepIndex ? 'var(--accent)' : 'var(--text)',
                fontWeight: step.stepIndex === activeStep.stepIndex ? 700 : 400,
              }}
            >
              <span>{step.expression}</span>
              <span style={{ color: 'var(--muted)' }}>= {step.value}</span>
            </div>
          ))}
        </div>
      </div>

      <PlaybackControls
        step={playback.step}
        totalSteps={trace.steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
    </div>
  );
}
