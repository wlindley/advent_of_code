import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  findNextPasswords,
  type PasswordRotationResult,
  type PasswordTraceStep,
  type TraceEventKind,
} from '../index';
import { PasswordOdometerView } from './PasswordOdometerView';

export interface PasswordVisualizerProps {
  readonly rawInput: string;
  readonly rotations: number;
}

type VizState =
  | { readonly ok: true; readonly result: PasswordRotationResult }
  | { readonly ok: false; readonly message: string };

const MAX_VIZ_FRAMES = 500;
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const EVENT_COLORS: Readonly<Record<TraceEventKind, string>> = {
  start: 'var(--muted)',
  'forbidden-skip': 'var(--warn)',
  candidate: 'var(--accent)',
  accepted: 'var(--ok)',
};

function buildVizState(rawInput: string, rotations: number): VizState {
  try {
    return { ok: true, result: findNextPasswords(rawInput, rotations, MAX_VIZ_FRAMES) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function MetricTile({
  eyebrow,
  value,
  sub,
  color,
}: {
  readonly eyebrow: string;
  readonly value: string;
  readonly sub: string;
  readonly color?: string;
}) {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{eyebrow}</span>
      <strong style={{ ...(color === undefined ? {} : { color }), fontFamily: MONO_FONT }}>{value}</strong>
      <span className="metric-sub">{sub}</span>
    </div>
  );
}

function SummaryMetrics({
  active,
  result,
}: {
  readonly active: PasswordTraceStep;
  readonly result: PasswordRotationResult;
}) {
  return (
    <div className="metrics-grid">
      <MetricTile
        eyebrow="Current Password"
        value={active.audit.password}
        sub={`Event: ${active.event}`}
        color={EVENT_COLORS[active.event]}
      />
      <MetricTile
        eyebrow="Rotation"
        value={`${active.rotation} / ${active.targetRotations}`}
        sub={`Frame ${active.stepIndex + 1} of ${result.steps.length}`}
      />
      <MetricTile
        eyebrow="Candidates Checked"
        value={active.candidatesChecked.toLocaleString()}
        sub={`Total: ${result.totalCandidatesChecked.toLocaleString()}`}
        color="var(--accent)"
      />
      <MetricTile
        eyebrow="Skipped by i/o/l Jumps"
        value={active.skippedByJump.toLocaleString()}
        sub={`Total: ${result.totalSkippedByJump.toLocaleString()}`}
        color="var(--gold)"
      />
      <MetricTile
        eyebrow="Accepted Passwords"
        value={result.finalPassword}
        sub={result.acceptedPasswords.join(' -> ')}
        color="var(--ok)"
      />
    </div>
  );
}

function MilestoneLog({ steps, activeStepIndex }: { readonly steps: readonly PasswordTraceStep[]; readonly activeStepIndex: number }) {
  const start = Math.max(0, activeStepIndex - 11);
  const visible = steps.slice(start, activeStepIndex + 1).reverse();

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--surface)', padding: '0.65rem 0.8rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem', fontSize: '0.84rem' }}>
        <strong>Trace Milestone Log</strong>
        <span className="muted">Showing {visible.length} recent sampled frames</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', maxHeight: '220px', overflowY: 'auto' }}>
        {visible.map((item) => {
          const isActive = item.stepIndex === activeStepIndex;
          const color = EVENT_COLORS[item.event];
          return (
            <div
              key={item.stepIndex}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: '0.5rem',
                padding: '0.3rem 0.5rem',
                borderRadius: '6px',
                border: `1px solid ${isActive ? color : 'var(--border)'}`,
                background: isActive ? 'var(--bg)' : 'var(--surface)',
                fontFamily: MONO_FONT,
                fontSize: '0.8rem',
              }}
            >
              <span>
                #{item.stepIndex + 1} <strong style={{ color }}>{item.audit.password}</strong> ({item.event})
              </span>
              <span className="muted">
                checked {item.candidatesChecked.toLocaleString()} · skipped {item.skippedByJump.toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Interactive base-26 password odometer, policy audit, and jump-skip visualizer. */
export function PasswordVisualizer({ rawInput, rotations }: PasswordVisualizerProps) {
  const state = useMemo(() => buildVizState(rawInput, rotations), [rawInput, rotations]);
  const totalSteps = state.ok ? state.result.steps.length : 0;
  const playback = usePlayback(totalSteps, `${rawInput}::${rotations}`, 120);

  if (!state.ok) {
    return (
      <div className="stack">
        <p className="error-text">{state.message}</p>
      </div>
    );
  }

  const active = state.result.steps[playback.step] ?? state.result.steps[0]!;
  return (
    <div className="stack">
      <PlaybackControls
        step={playback.step}
        totalSteps={state.result.steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      <SummaryMetrics active={active} result={state.result} />
      <PasswordOdometerView audit={active.audit} />
      <MilestoneLog steps={state.result.steps} activeStepIndex={active.stepIndex} />
    </div>
  );
}
