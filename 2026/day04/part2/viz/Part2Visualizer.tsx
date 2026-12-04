import { useMemo, type ReactElement } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  parseConcatenatedBarcode,
  type PeriodProbeStep,
} from '../../shared';
import { solver } from '../domain';
import { PeriodFoldCanvas } from './PeriodFoldCanvas';

const RECENT_ROW_LIMIT = 8;

export interface Part2VisualizerProps {
  readonly rawInput: string;
}

function renderMetricTile(label: string, value: string, tone?: 'gold' | 'ok' | 'err'): ReactElement {
  const colorStyle =
    tone === 'ok'
      ? { color: 'var(--ok)' }
      : tone === 'err'
        ? { color: 'var(--err)' }
        : undefined;
  return (
    <div className="metric-tile">
      <span className="eyebrow">{label}</span>
      <strong className={tone === 'gold' ? 'gold nowrap' : 'nowrap'} style={colorStyle}>
        {value}
      </strong>
    </div>
  );
}

function formatDetail(step: PeriodProbeStep): string {
  if (step.conflict !== null) {
    const c = step.conflict;
    return `r=${c.residue}: #${c.firstIndex}(${c.firstColor}) vs #${c.secondIndex}(${c.secondColor})`;
  }
  return step.patternPreview ?? 'Valid';
}

function renderProbeTable(steps: readonly PeriodProbeStep[], activeIndex: number): ReactElement {
  const start = Math.max(0, activeIndex - (RECENT_ROW_LIMIT - 1));
  const visible = steps.slice(start, activeIndex + 1);
  return (
    <div className="table-scroll">
      <table className="quality-table">
        <thead>
          <tr>
            <th>Probe</th>
            <th>Period p</th>
            <th>Status</th>
            <th>Detail (Conflict / Seed)</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((s) => {
            const isCurrent = s.stepIndex === activeIndex;
            return (
              <tr
                key={s.stepIndex}
                style={isCurrent ? { background: 'var(--bg)', fontWeight: 600 } : undefined}
              >
                <td className="nowrap">{s.stepIndex + 1}</td>
                <td className="nowrap">{s.period}</td>
                <td className="nowrap" style={{ color: s.valid ? 'var(--ok)' : 'var(--err)' }}>
                  {s.valid ? 'Valid' : 'Conflict'}
                </td>
                <td>
                  <code>{formatDetail(s)}</code>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Interactive Part 2 visualizer showing 2D period-folded barcode alignment and conflicts. */
export function Part2Visualizer({ rawInput }: Part2VisualizerProps): ReactElement {
  const traceState = useMemo(() => {
    try {
      const barcode = parseConcatenatedBarcode(rawInput);
      const steps = solver.trace(rawInput, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
      return { ok: true as const, raw: barcode.raw, steps };
    } catch (error) {
      return {
        ok: false as const,
        message: error instanceof Error ? error.message : String(error),
      };
    }
  }, [rawInput]);

  const steps = traceState.ok ? traceState.steps : [];
  const playback = usePlayback(steps.length, rawInput, 45);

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
        {renderMetricTile('Candidate Period p', String(current.period), 'gold')}
        {renderMetricTile('Status', current.valid ? 'Valid' : 'Conflict', current.valid ? 'ok' : 'err')}
        {renderMetricTile('Barcode Length L', String(current.barcodeLength))}
        {renderMetricTile('Known Positions K', String(current.knownCount))}
        {renderMetricTile(current.valid ? 'Winning Seed' : 'Conflict Detail', formatDetail(current))}
      </div>
      <PeriodFoldCanvas raw={traceState.raw} step={current} />
      <PlaybackControls
        step={playback.step}
        totalSteps={steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      {renderProbeTable(steps, playback.step)}
    </div>
  );
}
