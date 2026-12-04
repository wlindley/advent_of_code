import { useMemo } from 'react';
import { formatCompactBigInt } from '../../../../shared/core';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  computeQuantumEntanglement,
  parsePackageWeights,
  traceSleighBalance,
  type BalanceTraceFrame,
  type PartitionPolicy,
} from '../index';
import { SleighBalanceCanvas } from './SleighBalanceCanvas';

export interface SleighBalanceVisualizerProps {
  readonly input: string;
  readonly policy: PartitionPolicy;
}

type TraceBundle =
  | { readonly ok: true; readonly frames: readonly BalanceTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(input: string, policy: PartitionPolicy): TraceBundle {
  try {
    const weights = parsePackageWeights(input);
    return { ok: true, frames: traceSleighBalance(weights, policy, DEFAULT_MAX_TRACE_STEPS) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function formatQeShort(qe: bigint): string {
  const str = qe.toString();
  return str.length <= 16 ? str : formatCompactBigInt(qe);
}

function KpiTile({ eyebrow, value, sub, color }: { readonly eyebrow: string; readonly value: string; readonly sub: string; readonly color: string }) {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{eyebrow}</span>
      <strong style={{ color }}>{value}</strong>
      <span className="metric-sub">{sub}</span>
    </div>
  );
}

function SummaryStrip({ current, finalFrame, policy }: { readonly current: BalanceTraceFrame; readonly finalFrame: BalanceTraceFrame; readonly policy: PartitionPolicy }) {
  const currentQe = current.candidateQe === null ? '—' : formatQeShort(current.candidateQe);
  return (
    <div className="metrics-grid">
      <KpiTile eyebrow="Target Weight" value={String(finalFrame.targetWeight)} sub={`${policy.groupCount} equal compartments`} color="var(--text)" />
      <KpiTile eyebrow="Min |Group 1|" value={String(finalFrame.candidateSize)} sub={`Active |G1|: ${current.candidateGroup.length || '—'}`} color="var(--accent)" />
      <KpiTile eyebrow="Min Quantum Entanglement" value={formatQeShort(finalFrame.bestQe!)} sub={`Frame QE: ${currentQe}`} color="var(--gold)" />
      <KpiTile eyebrow="Branch-and-Bound" value={`${finalFrame.candidatesChecked} checked`} sub={`QE pruned: ${finalFrame.prunedByQe}`} color="var(--ok)" />
    </div>
  );
}

function WitnessTable({ frame, policy }: { readonly frame: BalanceTraceFrame; readonly policy: PartitionPolicy }) {
  const groups = frame.witnessGroups;
  return (
    <div className="table-scroll">
      <table className="quality-table">
        <thead>
          <tr><th>Compartment</th><th>Packages</th><th>Total Weight</th><th>Quantum Entanglement</th><th>Weights</th></tr>
        </thead>
        <tbody>
          {policy.compartmentLabels.map((label, idx) => {
            const weights = groups[idx] ?? [];
            const sum = weights.reduce((acc, w) => acc + w, 0);
            const qe = weights.length > 0 ? formatQeShort(computeQuantumEntanglement(weights)) : '—';
            const rowStyle = idx === 0 ? { background: 'rgba(9, 105, 218, 0.08)', fontWeight: 600 } : undefined;
            return (
              <tr key={label} style={rowStyle}>
                <td>{idx === 0 ? `${label} (G1)` : label}</td>
                <td>{weights.length > 0 ? weights.length : '—'}</td>
                <td>{weights.length > 0 ? sum : '—'}</td>
                <td><code>{qe}</code></td>
                <td><code>{weights.length > 0 ? weights.join(', ') : '—'}</code></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Shared interactive Sleigh Balance visualizer for AoC 2015 Day 24. */
export function SleighBalanceVisualizer({ input, policy }: SleighBalanceVisualizerProps) {
  const sim = useMemo(() => buildTrace(input, policy), [input, policy]);
  const frames = sim.ok ? sim.frames : [];
  const playback = usePlayback(frames.length, input, 340);

  if (!sim.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {sim.message}</p>
      </div>
    );
  }
  const current = frames[playback.step]!;
  const finalFrame = frames[frames.length - 1]!;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{policy.label}</span>
        <span className="muted">{current.note}</span>
      </div>
      <SummaryStrip current={current} finalFrame={finalFrame} policy={policy} />
      <SleighBalanceCanvas frame={current} policy={policy} />
      <PlaybackControls
        step={playback.step}
        totalSteps={frames.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      <WitnessTable frame={current} policy={policy} />
    </div>
  );
}
