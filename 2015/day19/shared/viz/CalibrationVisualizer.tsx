import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  CALIBRATION_STRATEGY,
  DEFAULT_MAX_TRACE_STEPS,
  MedicineSolver,
  type CalibrationStep,
  type PlantSpec,
} from '../index';
import { MoleculeRibbon, tokenizeWithHighlight } from './MoleculeRibbon';

type CalibrationTraceState =
  | { readonly ok: true; readonly spec: PlantSpec; readonly steps: readonly CalibrationStep[] }
  | { readonly ok: false; readonly message: string };

function buildCalibrationTrace(rawInput: string): CalibrationTraceState {
  try {
    const solver = new MedicineSolver(CALIBRATION_STRATEGY);
    const spec = solver.parse(rawInput);
    const steps = solver.trace(spec, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, spec, steps };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function DistinctCurveChart({
  steps,
  activeIndex,
}: {
  readonly steps: readonly CalibrationStep[];
  readonly activeIndex: number;
}) {
  const width = 460;
  const height = 76;
  const pad = 10;
  const maxVal = steps.reduce((best, s) => Math.max(best, s.distinctCount), 1);
  const denom = Math.max(1, steps.length - 1);
  const points = steps
    .map((s, idx) => {
      const x = pad + (idx / denom) * (width - pad * 2);
      const y = height - pad - (s.distinctCount / maxVal) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const active = steps[activeIndex]!;
  const ax = pad + (activeIndex / denom) * (width - pad * 2);
  const ay = height - pad - (active.distinctCount / maxVal) * (height - pad * 2);

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Distinct molecules discovered up to ${maxVal}`}
      style={{ maxWidth: `${width}px` }}
    >
      <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={points} />
      <line className="chart-cursor" x1={ax} y1={pad} x2={ax} y2={height - pad} />
      <circle cx={ax} cy={ay} r="4" fill="var(--ok)" stroke="var(--surface)" strokeWidth="1.5" />
    </svg>
  );
}

/** Interactive single-step molecule calibration visualizer for AoC 2015 Day 19 Part 1. */
export function CalibrationVisualizer({ rawInput }: { readonly rawInput: string }) {
  const trace = useMemo(() => buildCalibrationTrace(rawInput), [rawInput]);
  const steps = trace.ok ? trace.steps : [];
  const playback = usePlayback(steps.length, rawInput, 75);

  if (!trace.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {trace.message}</p>
      </div>
    );
  }

  const current = steps[playback.step]!;
  const hasMatches = current.totalApplications > 0;
  const before = tokenizeWithHighlight(
    trace.spec.molecule,
    current.offset,
    hasMatches ? current.rule.from.length : 0,
  );
  const after = tokenizeWithHighlight(
    current.result,
    current.offset,
    hasMatches ? current.rule.to.length : 0,
  );
  const afterColor = current.isNew ? 'var(--ok)' : 'var(--gold)';

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{CALIBRATION_STRATEGY.label}</span>
        {current.totalApplications > steps.length && (
          <span className="muted">
            Sampled {steps.length} of {current.totalApplications.toLocaleString()} applications
          </span>
        )}
      </div>

      <div className="metrics-grid">
        <div className="metric-tile">
          <span className="eyebrow">Distinct Molecules</span>
          <strong style={{ color: 'var(--ok)' }}>{current.distinctCount.toLocaleString()}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Application</span>
          <strong>
            {hasMatches ? `${current.applicationIndex + 1} / ${current.totalApplications}` : '0 / 0'}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Active Rule</span>
          <span>
            <strong>{current.rule.from} =&gt; {current.rule.to}</strong>{' '}
            <span className="badge" style={{ borderColor: afterColor, color: afterColor }}>
              {hasMatches ? (current.isNew ? 'NEW' : 'DUP') : 'NONE'}
            </span>
          </span>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Result Length</span>
          <strong>{current.result.length} chars</strong>
        </div>
      </div>

      <MoleculeRibbon
        label={`Source Molecule (match @ char ${current.offset})`}
        tokens={before.tokens}
        highlightStart={before.highlightStart}
        highlightLength={before.highlightLength}
        highlightColor="var(--accent)"
      />
      <MoleculeRibbon
        label="Resulting Molecule"
        tokens={after.tokens}
        highlightStart={after.highlightStart}
        highlightLength={after.highlightLength}
        highlightColor={afterColor}
      />

      <DistinctCurveChart steps={steps} activeIndex={playback.step} />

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
