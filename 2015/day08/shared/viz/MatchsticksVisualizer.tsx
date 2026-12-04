import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  MatchsticksSolver,
  type MatchsticksPolicy,
  type MatchsticksTraceStep,
} from '../index';
import { TokenRibbonView } from './TokenRibbonView';

export interface MatchsticksVisualizerProps {
  readonly rawInput: string;
  readonly policy: MatchsticksPolicy;
}

type TraceResult =
  | { readonly ok: true; readonly steps: readonly MatchsticksTraceStep[] }
  | { readonly ok: false; readonly message: string };

const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';

function buildTraceResult(rawInput: string, policy: MatchsticksPolicy): TraceResult {
  try {
    const steps = new MatchsticksSolver(policy).trace(rawInput, {
      maxSteps: DEFAULT_MAX_TRACE_STEPS,
    });
    return { ok: true, steps };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function RecentLinesTable({
  steps,
  activeStepIndex,
  policy,
}: {
  readonly steps: readonly MatchsticksTraceStep[];
  readonly activeStepIndex: number;
  readonly policy: MatchsticksPolicy;
}) {
  return (
    <div
      style={{
        border: '1px solid var(--border)',
        borderRadius: '8px',
        background: 'var(--surface)',
        padding: '0.6rem 0.75rem',
      }}
    >
      <span className="eyebrow" style={{ marginBottom: '0.35rem' }}>Recent Literal Breakdown</span>
      <div className="table-scroll">
        <table className="quality-table" style={{ fontFamily: MONO_FONT }}>
          <thead>
            <tr>
              <th>Line</th>
              <th>Literal</th>
              <th>{policy.primaryLabel}</th>
              <th>{policy.secondaryLabel}</th>
              <th>Δ</th>
              <th>Running</th>
            </tr>
          </thead>
          <tbody>
            {steps.map((step) => {
              const isActive = step.stepIndex === activeStepIndex;
              return (
                <tr
                  key={step.lineIndex}
                  style={{
                    color: isActive ? 'var(--accent)' : 'var(--text)',
                    fontWeight: isActive ? 700 : 400,
                  }}
                >
                  <td>#{step.lineIndex + 1}</td>
                  <td>{step.literal.raw}</td>
                  <td>{step.linePrimary}</td>
                  <td>{step.lineSecondary}</td>
                  <td>+{step.lineDelta}</td>
                  <td>{step.cumulativeDelta}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MetricsSummary({
  activeStep,
  policy,
}: {
  readonly activeStep: MatchsticksTraceStep;
  readonly policy: MatchsticksPolicy;
}) {
  return (
    <div className="metrics-grid">
      <div className="metric-tile">
        <span className="eyebrow">Running Overhead ({policy.deltaFormula})</span>
        <strong style={{ color: 'var(--ok)' }}>{activeStep.cumulativeDelta}</strong>
        <span className="metric-sub">Line Δ +{activeStep.lineDelta}</span>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Total {policy.primaryLabel}</span>
        <strong style={{ color: 'var(--accent)' }}>{activeStep.cumulativePrimary}</strong>
        <span className="metric-sub">Line: {activeStep.linePrimary}</span>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Total {policy.secondaryLabel}</span>
        <strong>{activeStep.cumulativeSecondary}</strong>
        <span className="metric-sub">Line: {activeStep.lineSecondary}</span>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Line Progress</span>
        <strong>{activeStep.lineIndex + 1} / {activeStep.totalLines}</strong>
        <span className="metric-sub">Escapes on line: {activeStep.literal.escapeCount}</span>
      </div>
    </div>
  );
}

/** Shared interactive string-literal overhead visualizer for AoC 2015 Day 8. */
export function MatchsticksVisualizer({ rawInput, policy }: MatchsticksVisualizerProps) {
  const result = useMemo(() => buildTraceResult(rawInput, policy), [rawInput, policy]);
  const steps = result.ok ? result.steps : [];
  const playback = usePlayback(steps.length, rawInput, 60);

  if (!result.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to parse string literals: {result.message}</p>
      </div>
    );
  }

  const activeStep = steps[playback.step]!;
  const recentSteps = steps.slice(Math.max(0, playback.step - 4), playback.step + 1);

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{policy.label}</span>
        <span className="badge">{policy.deltaFormula}</span>
        {steps.length < activeStep.totalLines && (
          <span className="muted">
            Sampled {steps.length} of {activeStep.totalLines} lines
          </span>
        )}
      </div>
      <MetricsSummary activeStep={activeStep} policy={policy} />
      <TokenRibbonView literal={activeStep.literal} policy={policy} />
      <RecentLinesTable steps={recentSteps} activeStepIndex={activeStep.stepIndex} policy={policy} />
      <PlaybackControls
        step={playback.step}
        totalSteps={steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
    </div>
  );
}
