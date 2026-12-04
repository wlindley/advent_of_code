import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  evaluateJsonLedger,
  parseJsonDocument,
  traceJsonLedger,
  type AccountingSummary,
  type LedgerTraceStep,
  type ObjectFilterPolicy,
} from '../index';
import { LedgerCanvas } from './LedgerCanvas';

export interface AbacusVisualizerProps {
  readonly rawInput: string;
  readonly policy: ObjectFilterPolicy;
}

type VizState =
  | { readonly ok: true; readonly summary: AccountingSummary; readonly steps: readonly LedgerTraceStep[] }
  | { readonly ok: false; readonly message: string };

const MAX_VIZ_FRAMES = 400;
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';

function buildVizState(rawInput: string, policy: ObjectFilterPolicy): VizState {
  try {
    const doc = parseJsonDocument(rawInput);
    const summary = evaluateJsonLedger(doc, policy);
    const steps = traceJsonLedger(doc, policy, MAX_VIZ_FRAMES);
    return { ok: true, summary, steps };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function MetricTile({ eyebrow, value, sub, color }: {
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

function formatDelta(step: LedgerTraceStep): string {
  if (step.kind === 'pruned-object') return 'pruned';
  return step.value >= 0 ? `+${step.value}` : String(step.value);
}

function SummaryMetrics({ active, summary, policy }: {
  readonly active: LedgerTraceStep;
  readonly summary: AccountingSummary;
  readonly policy: ObjectFilterPolicy;
}) {
  const isPruned = active.kind === 'pruned-object';
  const tiles = [
    { eyebrow: 'Running Sum', value: active.runningSum.toLocaleString(), sub: `Final total: ${summary.totalSum.toLocaleString()}`, color: 'var(--accent)' },
    { eyebrow: 'Numbers Counted', value: active.numbersCounted.toLocaleString(), sub: `Document total: ${summary.numbersCounted.toLocaleString()}`, color: 'var(--ok)' },
    { eyebrow: 'Objects Pruned', value: active.objectsPruned.toLocaleString(), sub: `${policy.label} (${summary.objectsPruned} total)`, color: active.objectsPruned > 0 ? 'var(--gold)' : 'var(--muted)' },
    { eyebrow: 'Current Event', value: isPruned ? 'Pruned' : formatDelta(active), sub: `Depth ${active.depth} (max ${summary.maxDepth}) · ${active.eventIndex + 1}/${active.totalEvents}`, color: isPruned ? 'var(--gold)' : 'var(--ok)' },
    { eyebrow: 'JSONPath', value: active.path, sub: `Frame ${active.stepIndex + 1}` },
  ];
  return (
    <div className="metrics-grid">
      {tiles.map((t) => <MetricTile key={t.eyebrow} {...t} />)}
    </div>
  );
}

function LedgerEventRow({ item, isActive }: { readonly item: LedgerTraceStep; readonly isActive: boolean }) {
  const kindColor = item.kind === 'pruned-object' ? 'var(--gold)' : 'var(--ok)';
  return (
    <tr style={{ background: isActive ? 'var(--bg)' : 'var(--surface)', borderBottom: '1px solid var(--border)', fontWeight: isActive ? 600 : 400 }}>
      <td style={{ padding: '0.28rem 0.4rem' }}>#{item.eventIndex + 1}</td>
      <td style={{ padding: '0.28rem 0.4rem', color: kindColor }}>{item.kind}</td>
      <td style={{ padding: '0.28rem 0.4rem' }}>{item.path}</td>
      <td style={{ padding: '0.28rem 0.4rem' }}>{item.depth}</td>
      <td style={{ padding: '0.28rem 0.4rem', textAlign: 'right', color: kindColor }}>{formatDelta(item)}</td>
      <td style={{ padding: '0.28rem 0.4rem', textAlign: 'right' }}>{item.runningSum.toLocaleString()}</td>
    </tr>
  );
}

function RecentLedgerTable({ steps, activeStepIndex }: { readonly steps: readonly LedgerTraceStep[]; readonly activeStepIndex: number }) {
  const visible = steps.slice(Math.max(0, activeStepIndex - 9), activeStepIndex + 1).reverse();
  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--surface)', padding: '0.65rem 0.8rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem', fontSize: '0.84rem' }}>
        <strong>Recent Ledger Events</strong>
        <span className="muted">Showing {visible.length} sampled frames</span>
      </div>
      <div style={{ overflowX: 'auto', maxHeight: '220px', overflowY: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: MONO_FONT, fontSize: '0.8rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--muted)' }}>
              <th style={{ padding: '0.25rem 0.4rem' }}>Event</th><th style={{ padding: '0.25rem 0.4rem' }}>Kind</th>
              <th style={{ padding: '0.25rem 0.4rem' }}>Path</th><th style={{ padding: '0.25rem 0.4rem' }}>Depth</th>
              <th style={{ padding: '0.25rem 0.4rem', textAlign: 'right' }}>Delta</th>
              <th style={{ padding: '0.25rem 0.4rem', textAlign: 'right' }}>Sum</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => <LedgerEventRow key={item.stepIndex} item={item} isActive={item.stepIndex === activeStepIndex} />)}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Interactive JSON accounting ledger visualizer with running-sum curve and event trace table. */
export function AbacusVisualizer({ rawInput, policy }: AbacusVisualizerProps) {
  const state = useMemo(() => buildVizState(rawInput, policy), [rawInput, policy]);
  const totalSteps = state.ok ? state.steps.length : 0;
  const playback = usePlayback(totalSteps, `${rawInput}::${policy.mode}`, 45);

  if (!state.ok) {
    return (
      <div className="stack">
        <p className="error-text">{state.message}</p>
      </div>
    );
  }

  const active = state.steps[playback.step] ?? state.steps[0]!;
  return (
    <div className="stack">
      <PlaybackControls
        step={playback.step}
        totalSteps={state.steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      <SummaryMetrics active={active} summary={state.summary} policy={policy} />
      <LedgerCanvas steps={state.steps} activeStepIndex={active.stepIndex} />
      <RecentLedgerTable steps={state.steps} activeStepIndex={active.stepIndex} />
    </div>
  );
}
