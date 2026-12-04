import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  ElfDeliverySolver,
  type DeliveryPolicy,
  type HouseRecordStep,
} from '../index';
import { DivisorWaveCanvas } from './DivisorWaveCanvas';

export interface HouseDeliveryVisualizerProps {
  readonly rawInput: string;
  readonly policy: DeliveryPolicy;
}

type TraceResult =
  | { readonly ok: true; readonly steps: readonly HouseRecordStep[] }
  | { readonly ok: false; readonly message: string };

function buildHouseTrace(rawInput: string, policy: DeliveryPolicy): TraceResult {
  try {
    const solver = new ElfDeliverySolver(policy);
    const steps = solver.trace(rawInput, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, steps };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function MetricsStrip({ current }: { readonly current: HouseRecordStep }) {
  const pct = Math.min(100, Math.round((current.presents / current.targetPresents) * 100));
  return (
    <div className="metrics-grid">
      <div className="metric-tile">
        <span className="eyebrow">House</span>
        <strong style={{ color: current.reachedTarget ? 'var(--ok)' : 'var(--accent)' }}>
          #{current.houseNumber.toLocaleString()}
        </strong>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Presents Delivered</span>
        <strong style={{ color: current.reachedTarget ? 'var(--ok)' : 'var(--text)' }}>
          {current.presents.toLocaleString()} ({pct}%)
        </strong>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Target Threshold</span>
        <strong style={{ color: 'var(--gold)' }}>{current.targetPresents.toLocaleString()}</strong>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Eligible Elves / Record</span>
        <strong>
          {current.activeDivisorCount} elves · #{current.recordIndex + 1} / {current.totalRecords}
        </strong>
      </div>
    </div>
  );
}

function RecentRecordsTable({
  steps,
  activeIndex,
}: {
  readonly steps: readonly HouseRecordStep[];
  readonly activeIndex: number;
}) {
  const start = Math.max(0, activeIndex - 5);
  const recent = steps.slice(start, activeIndex + 1).reverse();
  return (
    <div className="table-scroll">
      <table className="quality-table">
        <thead>
          <tr>
            <th>Record</th>
            <th>House</th>
            <th>Presents</th>
            <th>Eligible Elves</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {recent.map((row) => (
            <tr key={row.houseNumber}>
              <td>#{row.recordIndex + 1}</td>
              <td>{row.houseNumber.toLocaleString()}</td>
              <td>{row.presents.toLocaleString()}</td>
              <td>{row.activeDivisorCount}</td>
              <td>
                <span
                  className="badge"
                  style={{
                    borderColor: row.reachedTarget ? 'var(--ok)' : 'var(--border)',
                    color: row.reachedTarget ? 'var(--ok)' : 'var(--muted)',
                  }}
                >
                  {row.reachedTarget ? 'TARGET REACHED' : 'NEW RECORD'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Shared interactive house-delivery record-climbing visualizer for AoC 2015 Day 20. */
export function HouseDeliveryVisualizer({ rawInput, policy }: HouseDeliveryVisualizerProps) {
  const trace = useMemo(() => buildHouseTrace(rawInput, policy), [rawInput, policy]);
  const steps = trace.ok ? trace.steps : [];
  const playback = usePlayback(steps.length, rawInput, 90);

  if (!trace.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {trace.message}</p>
      </div>
    );
  }

  const current = steps[playback.step]!;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{policy.label}</span>
        {current.totalRecords > steps.length && (
          <span className="muted">
            Sampled {steps.length} of {current.totalRecords.toLocaleString()} record houses
          </span>
        )}
      </div>
      <MetricsStrip current={current} />
      <DivisorWaveCanvas steps={steps} activeIndex={playback.step} />
      <PlaybackControls
        step={playback.step}
        totalSteps={steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      <RecentRecordsTable steps={steps} activeIndex={playback.step} />
    </div>
  );
}
