import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  AuntSueSolver,
  DEFAULT_MAX_TRACE_STEPS,
  MFCSAM_READING,
  type CompoundCheck,
  type MfcsamPolicy,
  type SueAuditStep,
} from '../index';
import { MfcsamTapeView } from './MfcsamTapeView';

export interface MfcsamVisualizerProps {
  readonly rawInput: string;
  readonly policy: MfcsamPolicy;
}

type VisualizationState =
  | { readonly ok: true; readonly steps: readonly SueAuditStep[]; readonly winningSueId: number }
  | { readonly ok: false; readonly message: string };

const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const PANEL_STYLE = {
  border: '1px solid var(--border)',
  borderRadius: '8px',
  background: 'var(--surface)',
  padding: '0.6rem 0.75rem',
} as const;

function buildVisualizationState(rawInput: string, policy: MfcsamPolicy): VisualizationState {
  try {
    const steps = new AuntSueSolver(policy, MFCSAM_READING).trace(rawInput, {
      maxSteps: DEFAULT_MAX_TRACE_STEPS,
    });
    return { ok: true, steps, winningSueId: steps[steps.length - 1]!.profile.id };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function MetricTile({ eyebrow, value, sub, color }: {
  readonly eyebrow: string; readonly value: string | number; readonly sub: string; readonly color?: string;
}) {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{eyebrow}</span>
      <strong style={color === undefined ? undefined : { color }}>{value}</strong>
      <span className="metric-sub">{sub}</span>
    </div>
  );
}

function AuditMetrics({ step, policy, winningSueId }: {
  readonly step: SueAuditStep; readonly policy: MfcsamPolicy; readonly winningSueId: number;
}) {
  const passedFacts = step.checks.filter((c) => c.matched).length;
  return (
    <div className="metrics-grid">
      <MetricTile eyebrow="Inspecting Sue" value={`#${step.profile.id}`} sub={`Profile ${step.sueIndex + 1} of ${step.totalSues}`} color="var(--accent)" />
      <MetricTile eyebrow="Status" value={step.matched ? 'MATCH' : 'ELIMINATED'} sub={`${passedFacts} / ${step.checks.length} facts pass`} color={step.matched ? 'var(--ok)' : 'var(--err)'} />
      <MetricTile eyebrow="Sues Eliminated" value={step.eliminatedCount} sub={`Out of ${step.totalSues} profiles`} />
      <MetricTile eyebrow="Policy Mode" value={policy.mode === 'part1' ? 'Part 1 (=)' : 'Part 2 (=, >, <)'} sub={policy.label} />
      <MetricTile
        eyebrow="Winning Sue"
        value={step.matchedSueId !== null ? `#${step.matchedSueId}` : 'Scanning…'}
        sub={`Unique match: #${winningSueId}`}
        color={step.matchedSueId !== null ? 'var(--ok)' : 'var(--gold)'}
      />
    </div>
  );
}

function CheckSummary({ checks }: { readonly checks: readonly CompoundCheck[] }) {
  return (
    <span style={{ fontFamily: MONO_FONT, display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      {checks.map((c) => (
        <span key={c.compound} style={{ color: c.matched ? 'var(--ok)' : 'var(--err)' }}>
          {`${c.compound}: ${c.actual} ${c.op} ${c.target} (${c.matched ? 'OK' : 'FAIL'})`}
        </span>
      ))}
    </span>
  );
}

function RecentAuditsTable({ steps, activeIndex }: {
  readonly steps: readonly SueAuditStep[]; readonly activeIndex: number;
}) {
  const recent = steps.slice(Math.max(0, activeIndex - 9), activeIndex + 1).reverse();
  return (
    <div style={PANEL_STYLE}>
      <span className="eyebrow" style={{ marginBottom: '0.35rem' }}>Recent Audited Sues</span>
      <div className="table-scroll">
        <table className="quality-table">
          <thead>
            <tr><th>Sue</th><th>Status</th><th>Remembered Compound Checks</th></tr>
          </thead>
          <tbody>
            {recent.map((item) => (
              <tr
                key={item.profile.id}
                style={{
                  fontWeight: item.stepIndex === activeIndex ? 700 : 400,
                  background: item.stepIndex === activeIndex ? 'var(--bg)' : undefined,
                }}
              >
                <td style={{ fontFamily: MONO_FONT }}>{`#${item.profile.id}`}</td>
                <td style={{ color: item.matched ? 'var(--ok)' : 'var(--err)', fontWeight: 600 }}>
                  {item.matched ? 'MATCH' : 'ELIMINATED'}
                </td>
                <td><CheckSummary checks={item.checks} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Shared interactive MFCSAM Aunt Sue audit visualizer for AoC 2015 Day 16. */
export function MfcsamVisualizer({ rawInput, policy }: MfcsamVisualizerProps) {
  const state = useMemo(() => buildVisualizationState(rawInput, policy), [rawInput, policy]);
  const steps = state.ok ? state.steps : [];
  const playback = usePlayback(steps.length, rawInput, 60);

  if (!state.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to audit Aunt Sue input: {state.message}</p>
      </div>
    );
  }

  const activeStep = steps[playback.step]!;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{policy.label}</span>
        <span className="badge">{`${activeStep.totalSues} Aunt Sues`}</span>
        <span className="badge">{`Frame ${playback.step + 1} / ${steps.length}`}</span>
      </div>
      <AuditMetrics step={activeStep} policy={policy} winningSueId={state.winningSueId} />
      <MfcsamTapeView checks={activeStep.checks} policy={policy} target={MFCSAM_READING} />
      <PlaybackControls
        step={playback.step} totalSteps={steps.length} isPlaying={playback.isPlaying} speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay} onStepChange={playback.setStep} onSpeedChange={playback.setSpeedMs}
      />
      <RecentAuditsTable steps={steps} activeIndex={playback.step} />
    </div>
  );
}
