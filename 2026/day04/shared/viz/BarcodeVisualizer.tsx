import { useMemo, type ReactElement } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { BarcodePeriodSolver, DEFAULT_MAX_TRACE_STEPS, type BarcodeTraceStep } from '../index';
import { BarcodeStripView } from './BarcodeStripView';

const SOLVER = new BarcodePeriodSolver();
const RECENT_ROW_LIMIT = 8;

export interface BarcodeVisualizerProps {
  readonly rawInput: string;
}

function renderMetricTile(label: string, value: string, highlight = false): ReactElement {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{label}</span>
      <strong className={highlight ? 'gold nowrap' : 'nowrap'}>{value}</strong>
    </div>
  );
}

function renderRecentRows(steps: readonly BarcodeTraceStep[], activeStepIndex: number): ReactElement {
  const start = Math.max(0, activeStepIndex - (RECENT_ROW_LIMIT - 1));
  const visible = steps.slice(start, activeStepIndex + 1);
  return (
    <div className="table-scroll">
      <table className="quality-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Damaged</th>
            <th>Min Period</th>
            <th>Seed</th>
            <th>Wildcards</th>
            <th>Running Sum</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((s) => {
            const isCurrent = s.stepIndex === activeStepIndex;
            return (
              <tr
                key={s.stepIndex}
                style={isCurrent ? { background: 'var(--bg)', fontWeight: 600 } : undefined}
              >
                <td className="nowrap">{s.barcodeIndex + 1}</td>
                <td><code>{s.result.raw}</code></td>
                <td className="nowrap">{s.result.minPeriod}</td>
                <td><code>{s.result.pattern}</code></td>
                <td className="nowrap">{s.result.wildcardCount}</td>
                <td className="nowrap">{s.cumulativeInstructions}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Interactive step-by-step barcode period repair visualizer for Day 4. */
export function BarcodeVisualizer({ rawInput }: BarcodeVisualizerProps) {
  const traceState = useMemo(() => {
    try {
      const steps = SOLVER.trace(rawInput, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
      return { ok: true as const, steps };
    } catch (error) {
      return { ok: false as const, message: error instanceof Error ? error.message : String(error) };
    }
  }, [rawInput]);

  const steps = traceState.ok ? traceState.steps : [];
  const playback = usePlayback(steps.length, rawInput, 75);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const current = steps[playback.step]!;
  return (
    <div className="stack">
      <div className="metrics-grid">
        {renderMetricTile('Total Instructions', String(current.cumulativeInstructions), true)}
        {renderMetricTile('Barcode', `${current.barcodeIndex + 1} / ${current.totalBarcodes}`)}
        {renderMetricTile('Min Period p', String(current.result.minPeriod))}
        {renderMetricTile('Pattern Seed', current.result.pattern)}
        {renderMetricTile('Wildcards Repaired', String(current.result.wildcardCount))}
      </div>
      <BarcodeStripView result={current.result} />
      <PlaybackControls
        step={playback.step}
        totalSteps={steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      {renderRecentRows(steps, playback.step)}
    </div>
  );
}
